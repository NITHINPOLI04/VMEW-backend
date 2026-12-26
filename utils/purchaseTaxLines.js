/**
 * Server-side mirror of src/utils/purchaseTaxLines.ts.
 * Must remain algorithmically identical to the client helper.
 */

const { round2 } = require('./calcEngine');

function getLineRate(line, taxType) {
  if (taxType === 'igst') {
    return round2(Number(line && line.igstPercentage) || 0);
  }
  return round2((Number(line && line.sgstPercentage) || 0) + (Number(line && line.cgstPercentage) || 0));
}

function computeTaxLineAmounts(line, taxType) {
  const taxableValue = round2(Number(line && line.taxableValue) || 0);
  if (taxType === 'igst') {
    const igstPercentage = Number(line && line.igstPercentage) || 0;
    const igstAmount = round2((taxableValue * igstPercentage) / 100);
    return {
      taxableValue,
      sgstPercentage: 0,
      cgstPercentage: 0,
      igstPercentage,
      sgstAmount: 0,
      cgstAmount: 0,
      igstAmount,
    };
  }

  const sgstPercentage = Number(line && line.sgstPercentage) || 0;
  const cgstPercentage = Number(line && line.cgstPercentage) || 0;
  const sgstAmount = round2((taxableValue * sgstPercentage) / 100);
  const cgstAmount = round2((taxableValue * cgstPercentage) / 100);
  return {
    taxableValue,
    sgstPercentage,
    cgstPercentage,
    igstPercentage: 0,
    sgstAmount,
    cgstAmount,
    igstAmount: 0,
  };
}

function getTaxLines(record) {
  if (Array.isArray(record && record.taxLines) && record.taxLines.length > 0) {
    return record.taxLines.map((line) => ({
      taxableValue: Number(line.taxableValue) || 0,
      sgstPercentage: Number(line.sgstPercentage) || 0,
      cgstPercentage: Number(line.cgstPercentage) || 0,
      igstPercentage: Number(line.igstPercentage) || 0,
      sgstAmount: Number(line.sgstAmount) || 0,
      cgstAmount: Number(line.cgstAmount) || 0,
      igstAmount: Number(line.igstAmount) || 0,
    }));
  }

  const isIgst = record && record.taxType === 'igst';
  return [
    {
      taxableValue: Number(record && record.taxableValue) || 0,
      sgstPercentage: isIgst ? 0 : (record && record.sgstPercentage !== undefined ? Number(record.sgstPercentage) : 9),
      cgstPercentage: isIgst ? 0 : (record && record.cgstPercentage !== undefined ? Number(record.cgstPercentage) : 9),
      igstPercentage: isIgst ? (record && record.igstPercentage !== undefined ? Number(record.igstPercentage) : 18) : 0,
      sgstAmount: isIgst ? 0 : (Number(record && record.sgstAmount) || 0),
      cgstAmount: isIgst ? 0 : (Number(record && record.cgstAmount) || 0),
      igstAmount: isIgst ? (Number(record && record.igstAmount) || 0) : 0,
    },
  ];
}

function sumTaxLines(lines) {
  const taxableValue = round2(lines.reduce((s, l) => s + (Number(l.taxableValue) || 0), 0));
  const sgstAmount = round2(lines.reduce((s, l) => s + (Number(l.sgstAmount) || 0), 0));
  const cgstAmount = round2(lines.reduce((s, l) => s + (Number(l.cgstAmount) || 0), 0));
  const igstAmount = round2(lines.reduce((s, l) => s + (Number(l.igstAmount) || 0), 0));
  const rawTotal = round2(taxableValue + sgstAmount + cgstAmount + igstAmount);
  return { taxableValue, sgstAmount, cgstAmount, igstAmount, rawTotal };
}

function hasDuplicateRates(lines, taxType) {
  const seen = new Set();
  for (const line of lines) {
    const rate = getLineRate(line, taxType);
    if (seen.has(rate)) return true;
    seen.add(rate);
  }
  return false;
}

module.exports = {
  getLineRate,
  computeTaxLineAmounts,
  getTaxLines,
  sumTaxLines,
  hasDuplicateRates,
};
