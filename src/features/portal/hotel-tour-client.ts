import type { requestHotelTour as requestTour } from "./hotel-tour-request-action";
import type { observeTourCommission as observe } from "./hotel-tour-commission-action";
import type { readTourHistoryPage as readHistory } from "./hotel-tour-history-action";

export const tourApiPath = "/api/portal/tours";
async function post<T>(kind: string, data: unknown): Promise<T> {
  const response = await fetch(tourApiPath, {
    method: "POST",
    credentials: "same-origin",
    cache: "no-store",
    signal: AbortSignal.timeout(25_000),
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ kind, data }),
  });
  return response.json() as Promise<T>;
}

export const requestHotelTour: typeof requestTour = (data) => post("request", data);
export const observeTourCommission: typeof observe = (data) => post("commission", data);
export const readTourHistoryPage: typeof readHistory = async ({ actorId, revision, offset }) => {
  const params = new URLSearchParams({ actor: actorId, revision, offset: String(offset) });
  const response = await fetch(tourApiPath + "?" + params.toString(), {
    credentials: "same-origin",
    cache: "no-store",
    signal: AbortSignal.timeout(25_000),
  });
  return response.json();
};
