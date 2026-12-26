/**
 * server/validation/schemas.js
 *
 * Zod schemas for every route's request body.
 * Mirrors the Mongoose model shapes but enforces them at the HTTP layer
 * before any DB interaction.
 */

const { z } = require('zod');

// ─── Shared sub-schemas ────────────────────────────────────────────────────────

const taxedItem = z.object({
  description:    z.string().min(1, 'Description is required'),
  hsnSacCode:     z.string().default(''),
  quantity:       z.number().positive('Quantity must be positive'),
  unit:           z.string().min(1, 'Unit is required'),
  rate:           z.number().min(0, 'Rate must be ≥ 0'),
  taxableAmount:  z.number().min(0).optional(),
  sgstPercentage: z.number().min(0).max(100).optional(),
  sgstAmount:     z.number().min(0).optional(),
  cgstPercentage: z.number().min(0).max(100).optional(),
  cgstAmount:     z.number().min(0).optional(),
  igstPercentage: z.number().min(0).max(100).optional(),
  igstAmount:     z.number().min(0).optional(),
});

const dcItem = z.object({
  description: z.string().min(1, 'Description is required'),
  hsnSacCode:  z.string().default(''),
  quantity:    z.number().positive('Quantity must be positive'),
  unit:        z.string().min(1, 'Unit is required'),
});

const discountFields = {
  discountEnabled:     z.boolean().optional(),
  discountPercentage:  z.number().min(0).max(100).optional(),
  discountAmount:      z.number().min(0).optional(),
  discountType:        z.enum(['percentage', 'fixed']).default('percentage'),
  discountFixedAmount: z.number().min(0).optional(),
};

const taxTotals = {
  subTotal:   z.number().min(0).optional(),
  totalSgst:  z.number().min(0).optional(),
  totalCgst:  z.number().min(0).optional(),
  totalIgst:  z.number().min(0).optional(),
};

// ─── Auth ──────────────────────────────────────────────────────────────────────

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const signupSchema = z.object({
  email:    z.string().regex(EMAIL_REGEX, 'Invalid email format'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

const loginSchema = z.object({
  email:    z.string().regex(EMAIL_REGEX, 'Invalid email format'),
  password: z.string().min(1, 'Password is required'),
});

// ─── Invoice ───────────────────────────────────────────────────────────────────

const invoiceBodySchema = z.object({
  invoiceNumber: z.string().min(1, 'Invoice number is required'),
  date:          z.string().min(1, 'Date is required'),
  buyerName:     z.string().min(1, 'Buyer name is required'),
  buyerAddress:  z.string().min(1, 'Buyer address is required'),
  buyerGst:      z.string().min(1, 'Buyer GST is required'),
  buyerPan:      z.string().optional(),
  buyerMsme:     z.string().optional(),
  vessel:        z.string().optional(),
  poNumber:      z.string().optional(),
  dcNumber:      z.string().optional(),
  ewayBillNo:    z.string().optional(),
  items:         z.array(taxedItem).min(1, 'At least one item is required'),
  taxType:       z.enum(['sgstcgst', 'igst']),
  ...discountFields,
  ...taxTotals,
  grandTotal:    z.number().min(0, 'Grand total must be ≥ 0'),
  totalInWords:  z.string().optional(),
  paymentStatus: z.enum(['Payment Complete', 'Partially Paid', 'Unpaid']).default('Unpaid'),
  invoiceType:   z.enum(['Product', 'Service']).default('Product'),
  documentType:  z.enum(['invoice', 'credit_note', 'debit_note']).default('invoice'),
  linkedInvoiceId: z.string().optional().nullable(),
  linkedInvoiceNumber: z.string().optional().nullable(),
  reason:        z.string().max(200).optional().nullable(),
});

const paymentStatusSchema = z.object({
  status: z.enum(['Payment Complete', 'Partially Paid', 'Unpaid']),
  receivedAmount: z.number().min(0).optional(),
});

const paymentEntrySchema = z.object({
  paymentDate:     z.string().or(z.date()),
  grossAmount:     z.number().min(0, 'Gross amount must be ≥ 0'),
  mode:            z.enum(['NEFT', 'RTGS', 'Cheque', 'Cash', 'UPI']).default('NEFT'),
  utrNumber:       z.string().optional().default(''),
  notes:           z.string().max(300).optional().default(''),
  ldRecovery:      z.number().min(0).default(0),
  itTds:           z.number().min(0).default(0),
  otherPermanent:  z.number().min(0).default(0),
  otherPermanentNote: z.string().optional().default(''),
  gstTds:          z.number().min(0).default(0),
  gstRetention:    z.number().min(0).default(0),
  securityDeposit: z.number().min(0).default(0),
  bankGuarantee:   z.number().min(0).default(0),
  otherRecoverable: z.number().min(0).default(0),
  otherRecoverableNote: z.string().optional().default(''),
});

// ─── Delivery Challan ─────────────────────────────────────────────────────────

const dcBodySchema = z.object({
  dcNumber:      z.string().min(1, 'DC number is required'),
  date:          z.string().min(1, 'Date is required'),
  buyerName:     z.string().min(1, 'Buyer name is required'),
  buyerAddress:  z.string().min(1, 'Buyer address is required'),
  buyerGst:      z.string().optional(),
  poNumber:      z.string().min(1, 'PO number is required'),
  prqNumber:     z.string().optional(),
  vehicleName:   z.string().min(1, 'Vehicle name is required'),
  vehicleNumber: z.string().min(1, 'Vehicle number is required'),
  hslCodeNo:     z.string().optional(),
  items:         z.array(dcItem).min(1, 'At least one item is required'),
});

// ─── Quotation ─────────────────────────────────────────────────────────────────

const quotationBodySchema = z.object({
  quotationNumber: z.string().min(1, 'Quotation number is required'),
  date:            z.string().min(1, 'Date is required'),
  buyerName:       z.string().min(1, 'Buyer name is required'),
  buyerAddress:    z.string().min(1, 'Buyer address is required'),
  buyerGst:        z.string().optional(),
  refNumber:       z.string().optional(),
  enqNumber:       z.string().optional(),
  items:           z.array(taxedItem).min(1, 'At least one item is required'),
  taxType:         z.enum(['sgstcgst', 'igst']).optional(),
  ...discountFields,
  ...taxTotals,
  deliveryTerms:   z.string().optional(),
  paymentTerms:    z.string().optional(),
  guarantee:       z.string().optional(),
  validity:        z.string().optional(),
  grandTotal:      z.number().min(0),
  totalInWords:    z.string().optional(),
  note:            z.string().optional(),
});

// ─── Template ─────────────────────────────────────────────────────────────────

const letterheadSchema = z.object({
  companyName: z.string().min(1),
  gstNo:       z.string().min(1),
  address:     z.string().min(1),
  workshop:    z.string().optional().default(''),
  email:       z.string().optional().default(''),
  cell:        z.string().optional().default(''),
});

const defaultInfoSchema = z.object({
  bankName:   z.string().min(1),
  accountNo:  z.string().min(1),
  ifscCode:   z.string().min(1),
  branch:     z.string().optional().default(''),
  panNo:      z.string().optional().default(''),
  msmeNo:     z.string().optional().default(''),
  terms:      z.array(z.string()).optional().default([]),
});

// Use a discriminated union based on the :type param — validated in route handler
const templateBodySchema = z.union([letterheadSchema, defaultInfoSchema]);

// ─── Inventory ────────────────────────────────────────────────────────────────

const inventoryBodySchema = z.object({
  description:     z.string().min(1, 'Description is required'),
  hsnSacCode:      z.string().min(1, 'HSN/SAC code is required'),
  quantity:        z.number().nonnegative('Quantity must be ≥ 0'),
  unit:            z.enum(['Nos', 'Mts', 'Lts', 'Pkt', 'Kgs']),
  rate:            z.number().min(0, 'Rate must be ≥ 0'),
  transactionType: z.enum(['Sales', 'Purchase']),
  status:          z.string().default('In Stock'),
  financialYear:   z.string().min(1, 'Financial year is required'),
});

// ─── Supplier ─────────────────────────────────────────────────────────────────

const supplierBodySchema = z.object({
  name:    z.string().min(1, 'Supplier name is required'),
  address: z.string().optional().default(''),
  gstNo:   z.string().optional().default(''),
});

// ─── Customer ─────────────────────────────────────────────────────────────────

const customerBodySchema = z.object({
  name:    z.string().min(1, 'Customer name is required'),
  address: z.string().optional().default(''),
  gstNo:   z.string().optional().default(''),
  pan:     z.string().optional().default(''),
  msme:    z.string().optional().default(''),
});

// ─── Purchase Order ───────────────────────────────────────────────────────────

const poBodySchema = z.object({
  poNumber:        z.string().min(1, 'PO number is required'),
  date:            z.string().min(1, 'Date is required'),
  supplierName:    z.string().min(1, 'Supplier name is required'),
  supplierAddress: z.string().min(1, 'Supplier address is required'),
  supplierGst:     z.string().optional(),
  subject:         z.string().optional(),
  reference:       z.string().optional(),
  items:           z.array(taxedItem).min(1, 'At least one item is required'),
  taxType:         z.enum(['sgstcgst', 'igst']),
  ...discountFields,
  ...taxTotals,
  grandTotal:      z.number().min(0),
  totalInWords:    z.string().optional(),
  notes:           z.string().optional(),
});

// ─── Purchase Report ──────────────────────────────────────────────────────────

const purchaseTaxLineSchema = z.object({
  taxableValue:   z.number().positive('Taxable value must be greater than 0'),
  sgstPercentage: z.number().min(0).max(100).optional().default(0),
  cgstPercentage: z.number().min(0).max(100).optional().default(0),
  igstPercentage: z.number().min(0).max(100).optional().default(0),
  sgstAmount:     z.number().min(0).optional().default(0),
  cgstAmount:     z.number().min(0).optional().default(0),
  igstAmount:     z.number().min(0).optional().default(0),
});

const purchaseReportBodySchema = z.object({
  partyInvoiceNumber: z.string().min(1, 'Party invoice number is required'),
  date:               z.string().min(1, 'Date is required'),
  partyName:          z.string().min(1, 'Party name is required'),
  partyAddress:       z.string().optional().default(''),
  partyGst:           z.string().optional().default(''),
  taxType:            z.enum(['sgstcgst', 'igst']),
  taxableValue:       z.number().min(0, 'Taxable value must be ≥ 0'),
  sgstPercentage:     z.number().min(0).optional().default(9),
  cgstPercentage:     z.number().min(0).optional().default(9),
  igstPercentage:     z.number().min(0).optional().default(18),
  igstAmount:         z.number().min(0).default(0),
  cgstAmount:         z.number().min(0).default(0),
  sgstAmount:         z.number().min(0).default(0),
  totalAmount:        z.number().min(0, 'Total amount must be ≥ 0'),
  taxLines:           z.array(purchaseTaxLineSchema).min(1, 'At least 1 tax line is required').max(6, 'At most 6 tax lines are allowed').optional(),
  notes:              z.string().optional().default(''),
}).superRefine((data, ctx) => {
  if (!data.taxLines) return;
  data.taxLines.forEach((line, idx) => {
    if (data.taxType === 'igst') {
      if ((line.sgstPercentage ?? 0) !== 0 || (line.cgstPercentage ?? 0) !== 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['taxLines', idx],
          message: 'SGST and CGST percentages must be 0 on an IGST invoice',
        });
      }
    } else {
      if ((line.igstPercentage ?? 0) !== 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['taxLines', idx, 'igstPercentage'],
          message: 'IGST percentage must be 0 on a CGST + SGST invoice',
        });
      }
    }
  });
});

const purchaseReportPaymentEntrySchema = z.object({
  paymentDate:     z.string().or(z.date()),
  amount:          z.number().min(0, 'Amount must be ≥ 0'),
  mode:            z.enum(['NEFT', 'RTGS', 'Cheque', 'Cash', 'UPI']).default('NEFT'),
  referenceNumber: z.string().optional().default(''),
  notes:           z.string().max(300).optional().default(''),
});

module.exports = {
  signupSchema,
  loginSchema,
  invoiceBodySchema,
  paymentStatusSchema,
  paymentEntrySchema,
  dcBodySchema,
  quotationBodySchema,
  templateBodySchema,
  letterheadSchema,
  defaultInfoSchema,
  inventoryBodySchema,
  supplierBodySchema,
  customerBodySchema,
  poBodySchema,
  purchaseReportBodySchema,
  purchaseReportPaymentEntrySchema,
};
