import { projectEnvelope } from '../canonical-r107.mjs';

/** Compose two views from one verified canonical RPC, not separate database reads.
 * The caller passes the existing server-side policy and projection functions. */
export async function loadWork({resolve, read, canReadTasks, projectTasks, projectKross,projectOrganizationTasks,projectBrainKnowledge}) {
  const ctx = await resolve();
  if (!ctx) throw Error('Unauthenticated');
  const value = await read(ctx);
  const projects = projectEnvelope(value, ctx);
  // Canonical read has already independently revalidated session and role.
  // Do not project a task payload if the original context is not permitted.
  const allowed = canReadTasks(ctx);
  const hotel = allowed ? value.hotelOperations : null;
  const tasks = !allowed
    ? {state:'denied'}
    : !hotel
      ? {state:'transport_unavailable'}
      : projectTasks(hotel.tasks.rows);
  // Same verified envelope and property authority; freshness is evaluated against
  // the actual read cut (not a new clock or source). No second RPC or fallback.
  const kross = !allowed
    ? {state:'denied'}
    : !hotel
      ? {state:'transport_unavailable'}
      : projectKross(hotel.krossHealth.rows, projects.generatedAt);
  // Only the hotel block proves the narrower effective hotel scope after the canonical
  // reader's revalidation; an older organization-only envelope does not grant it.
  const cashAllowed = Boolean(hotel);
  const organizationTasks=allowed&&value.organizationWork&&projectOrganizationTasks?projectOrganizationTasks(value.organizationWork.tasks.rows):null;
  const brainKnowledge=allowed&&projectBrainKnowledge?projectBrainKnowledge(ctx,value):null;
  return {projects, tasks, organizationTasks,kross, cashAllowed, brainKnowledge, generatedAt:projects.generatedAt};
}
