import { apiRequest } from "./http";

export async function arriveVisit(payload: {
  userId: number;
  placeId: number;
  courseId?: number | null;
  userLat: number;
  userLon: number;
}) {
  return apiRequest("/api/visits/arrive", {
    method: "POST",
    body: payload,
  });
}
