const AUTH_TOKEN_KEY = "sunday-auth-token";
const USER_ID_KEY = "sunday-user-id";
const API_BASE_URL = "http://localhost:8081";

export type ApiResponse<T = unknown> = T;

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export function getAuthToken() {
  return localStorage.getItem(AUTH_TOKEN_KEY);
}

export function setAuthToken(token: string) {
  localStorage.setItem(AUTH_TOKEN_KEY, token);
}

export function clearAuthToken() {
  localStorage.removeItem(AUTH_TOKEN_KEY);
}

export function getCurrentUserId() {
  return localStorage.getItem(USER_ID_KEY);
}

export function setCurrentUserId(userId: string) {
  localStorage.setItem(USER_ID_KEY, userId);
}

type ApiRequestOptions = Omit<RequestInit, "body"> & {
  body?: BodyInit | Record<string, unknown> | null;
};

export async function apiRequest<T>(path: string, options: ApiRequestOptions = {}) {
  const token = getAuthToken();
  const headers = new Headers(options.headers);
  const isFormData = options.body instanceof FormData;

  if (options.body && !isFormData && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  let requestBody: BodyInit | null | undefined;

  if (!options.body) {
    requestBody = options.body;
  } else if (isFormData || typeof options.body === "string") {
    requestBody = options.body as BodyInit;
  } else {
    requestBody = JSON.stringify(options.body);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
    body: requestBody,
  });

  const contentType = response.headers.get("Content-Type") ?? "";
  const data = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const message =
      data && typeof data === "object" && "message" in data && typeof data.message === "string"
        ? data.message
        : "요청을 처리하지 못했어요.";

    throw new ApiError(message, response.status);
  }

  return data as T;
}
