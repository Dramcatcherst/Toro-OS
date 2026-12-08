import { z } from "zod";
import type { ToroResolvedContext } from "@/features/context/types";
import { hasPortalOrganizationContext } from "./model";
import { DIRECTORY_SCOPE } from "@/features/tools/directory";

const text = z.string().trim().min(1).max(240);
export const tourReviewSchema = z.object({
  actorId: z.uuid(),
  orgId: z.uuid(),
  propertyId: z.uuid(),
  offers: z.array(z.object({ id: z.uuid(), name: text })).max(100),
  requests: z
    .array(
      z.object({
        id: z.uuid(),
        experienceName: text,
        requestedDate: z.iso.date(),
        guestCount: z.number().int().positive(),
        status: text,
      }),
    )
    .max(100),
  observations: z
    .array(
      z.object({
        id: z.uuid(),
        requestId: z.uuid(),
        beneficiary: z.enum(["hotel", "reception"]),
        amount: z.union([z.string().regex(/^\d+(?:\.\d+)?$/), z.number().finite()]),
        currency: z.string().regex(/^[A-Z]{3}$/),
        amountKind: z.enum(["commission", "base"]),
        state: z.literal("pending_review"),
        createdAt: z.iso.datetime({ offset: true }),
      }),
    )
    .max(100),
});
export type TourReviewData = z.infer<typeof tourReviewSchema>;
export type TourReview = { state: "ready"; data: TourReviewData } | { state: "unavailable" | "denied" };

// The RPC validates the reception employee, department and property before returning rows.
export function canAttemptTourReview(context: ToroResolvedContext | null) {
  return (
    hasPortalOrganizationContext(context) &&
    context.orgId === DIRECTORY_SCOPE.orgId &&
    context.allowedDataScopes?.includes("work_org") &&
    Boolean(context.userId) &&
    Boolean(
      context.membership?.roles.some((role) =>
        ["ADMIN", "GERENCIA", "JEFE_DEPARTAMENTO", "EMPLEADO"].includes(role),
      ),
    )
  );
}
