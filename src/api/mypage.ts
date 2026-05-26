import { apiRequest } from "./http";
import type { MyPageRecords, MyPageSummary } from "./types";

type MyPagePeriod = "weekly" | "monthly" | "total";

function unwrapData<T>(value: unknown): T {
  if (value && typeof value === "object" && "data" in value) {
    return (value as { data: T }).data;
  }

  return value as T;
}

export async function getMyPageSummary(userId: string, period: MyPagePeriod = "total") {
  const params = new URLSearchParams({ period });
  const response = await apiRequest<unknown>(`/api/mypage/${userId}/summary?${params.toString()}`);

  return unwrapData<MyPageSummary>(response);
}

export async function getMyPageRecords(userId: string, period: MyPagePeriod = "total") {
  const params = new URLSearchParams({ period });
  const response = await apiRequest<unknown>(`/api/mypage/${userId}/records?${params.toString()}`);
  return unwrapData<MyPageRecords>(response);
}
