import { apiRequest } from "./http";
import type { Review } from "./types";

type CreateReviewPayload = {
  userId: number;
  placeId: number;
  courseId?: number | null;
  mood: string;
  comment: string;
};

function unwrapReview(value: unknown): Review {
  if (value && typeof value === "object" && "data" in value && value.data) {
    return normalizeReview(value.data as Review);
  }

  return normalizeReview(value as Review);
}

function normalizeReview(review: Review): Review {
  return {
    ...review,
    id: review.id !== undefined ? String(review.id) : undefined,
    sentence: review.sentence ?? review.comment ?? "",
  };
}

function unwrapReviews(value: unknown): Review[] {
  if (Array.isArray(value)) return value.map((review) => normalizeReview(review as Review));

  if (value && typeof value === "object") {
    const objectValue = value as {
      reviews?: unknown;
      data?: unknown;
      content?: unknown;
    };

    if (Array.isArray(objectValue.reviews)) {
      return objectValue.reviews.map((review) => normalizeReview(review as Review));
    }
    if (Array.isArray(objectValue.data)) {
      return objectValue.data.map((review) => normalizeReview(review as Review));
    }
    if (Array.isArray(objectValue.content)) {
      return objectValue.content.map((review) => normalizeReview(review as Review));
    }
  }

  return [];
}

export async function createReview(payload: CreateReviewPayload) {
  const response = await apiRequest<unknown>("/api/reviews", {
    method: "POST",
    body: payload,
  });

  return unwrapReview(response);
}

export async function getPlaceReviews(placeId: string) {
  const response = await apiRequest<unknown>(`/api/reviews/place/${placeId}`);
  return unwrapReviews(response);
}
