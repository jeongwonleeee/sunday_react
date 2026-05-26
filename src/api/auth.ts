import { apiRequest, setAuthToken, setCurrentUserId } from "./http";
import type { AuthResult } from "./types";

type ApiEnvelope<T> = {
  success?: boolean;
  message?: string;
  data?: T;
};

function unwrapAuthResult(response: AuthResult | ApiEnvelope<AuthResult>): AuthResult {
  const envelope = response as ApiEnvelope<AuthResult>;
  return envelope.data ? envelope.data : (response as AuthResult);
}

export function persistAuthResult(result: AuthResult) {
  const token = result.accessToken ?? result.token;
  const userId = result.user?.id ?? result.userId;
  const nickname = result.user?.nickname ?? result.nickname ?? result.user?.name;

  if (token) {
    setAuthToken(token);
  }

  if (userId !== undefined && userId !== null) {
    setCurrentUserId(String(userId));
  }

  if (nickname) {
    localStorage.setItem("sunday-user-name", nickname);
  }
}

export async function sendCode(countryCode: string, phoneNumber: string) {
  const params = new URLSearchParams({
    countryCode,
    phoneNumber,
  });

  return apiRequest(`/api/auth/send-code?${params.toString()}`, {
    method: "POST",
  });
}

export async function verifyCode(countryCode: string, phoneNumber: string, code: string) {
  const params = new URLSearchParams({
    countryCode,
    phoneNumber,
    code,
  });

  const response = await apiRequest<AuthResult | ApiEnvelope<AuthResult>>(
    `/api/auth/verify-code?${params.toString()}`,
    {
      method: "POST",
    },
  );

  return unwrapAuthResult(response);
}

export async function login(countryCode: string, phoneNumber: string, verificationCode: string) {
  const response = await apiRequest<AuthResult | ApiEnvelope<AuthResult>>("/api/auth/login", {
    method: "POST",
    body: {
      countryCode,
      phoneNumber,
      verificationCode,
    },
  });

  const result = unwrapAuthResult(response);

  persistAuthResult(result);
  return result;
}

export async function signup({
  countryCode,
  phoneNumber,
  nickname,
  profileImageUrl = null,
}: {
  countryCode: string;
  phoneNumber: string;
  nickname: string;
  profileImageUrl?: string | null;
}) {
  const response = await apiRequest<AuthResult | ApiEnvelope<AuthResult>>("/api/auth/signup", {
    method: "POST",
    body: {
      countryCode,
      phoneNumber,
      nickname,
      profileImageUrl,
    },
  });
  const result = unwrapAuthResult(response);

  persistAuthResult(result);
  return result;
}
