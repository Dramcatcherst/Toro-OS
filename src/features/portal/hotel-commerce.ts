import { z } from "zod";

const text = z.string().trim().min(1).max(240);
const date = z.iso.date();
const time = z.iso.datetime({ offset: true });
const when = z.union([date, time]);
const count = z.number().int().nonnegative();
const decimal = z.union([
  z
    .string()
    .regex(/^-?\d+(?:\.\d+)?$/)
    .max(50),
  z.number().finite(),
]);

function section<T extends z.ZodType>(item: T) {
  return z
    .object({ total: count, rows: z.array(item).max(100) })
    .refine((value) => value.total >= value.rows.length);
}

const inventoryItem = z.object({
  itemId: text,
  itemName: text,
  unit: text.nullable(),
  quantity: decimal.nullable(),
  locationName: text.nullable(),
  supplierDeclaredName: text.nullable(),
  countConfirmed: z.boolean(),
  lastCountedAt: when.nullable(),
  supplierName: text.nullable(),
});
const supplier = z.object({
  id: text,
  name: text,
  verifiedStatus: text.nullable(),
  updatedAt: when.nullable(),
});
const observation = z.object({
  sourceRow: text,
  datePartial: z
    .object({ day: z.number().int().min(1).max(31), month: z.number().int().min(1).max(12) })
    .nullable(),
  paymentMark: z.enum(["yes", "no", "blank", "stated_no_commission"]).nullable(),
  cashOrReceiptEvidence: z.boolean(),
  serviceDate: when.nullable(),
  service: text.nullable(),
  provider: text.nullable(),
  currency: z
    .string()
    .regex(/^[A-Z]{3}$/)
    .nullable(),
  saleAmount: decimal.nullable(),
  commissionAmount: decimal.nullable(),
  reservationReference: text.nullable(),
});
export const hotelCommerceEnvelope = z.object({
  actorId: z.uuid(),
  orgId: z.uuid(),
  propertyId: z.uuid(),
  generatedAt: time,
  inventory: section(inventoryItem),
  suppliers: section(supplier),
  experiences: z.object({
    total: count,
    activeAgreements: count,
    agreementsWithCommission: count,
    rows: z
      .array(z.object({ id: z.uuid(), name: text, category: text.nullable(), requestable: z.boolean() }))
      .max(100),
  }),
  commissions: z.object({
    sourceState: z.enum(["observed", "unavailable"]),
    sourceAsOf: when.nullable(),
    sourceVersion: text.nullable(),
    nextOffset: z.number().int().positive().nullable(),
    sourceRows: count,
    rows: z.array(observation).max(100),
  }),
});
export type HotelCommerceData = z.infer<typeof hotelCommerceEnvelope>;
export type HotelCommerceRead =
  | { state: "ready"; data: HotelCommerceData }
  | { state: "unavailable" | "denied" };
