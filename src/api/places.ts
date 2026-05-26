import { apiRequest } from "./http";
import type { Place } from "./types";

type RawPlace = Omit<Place, "tags"> & {
  id?: string | number;
  imageUrl?: string;
  healingScore?: number;
  healingscore?: number;
  recommendTarget?: string;
  address?: string;
  distanceKm?: number;
  tags?: string[] | string;
};

type GetPlacesOptions = {
  mood?: string;
  userLat?: number;
  userLon?: number;
};

type GetPlaceOptions = {
  userLat?: number;
  userLon?: number;
};

function normalizeTags(tags: RawPlace["tags"], mood?: string) {
  if (Array.isArray(tags)) return tags;
  if (typeof tags === "string") {
    return tags
      .split("#")
      .map((tag) => tag.trim())
      .filter(Boolean);
  }

  return mood ? [mood] : [];
}

function normalizePlace(place: RawPlace): Place {
  const healingScore = place.healingScore ?? place.healingscore;

  return {
    ...place,
    id: place.id ?? "",
    name: place.name ?? "",
    shortName: place.shortName ?? place.name,
    image: place.image ?? place.imageUrl,
    heroImage: place.heroImage ?? place.imageUrl ?? place.image,
    heading: place.heading ?? place.name,
    tags: normalizeTags(place.tags, place.mood),
    highlightTitle: place.highlightTitle ?? place.recommendTarget,
    highlightDescription:
      place.highlightDescription ?? (place.recommendTarget ? [place.recommendTarget] : []),
    sundayScore:
      place.sundayScore ??
      (typeof healingScore === "number" ? `${healingScore}` : undefined),
    healingScore,
  };
}

function unwrapPlaces(value: unknown): Place[] {
  if (Array.isArray(value)) return value.map((place) => normalizePlace(place as RawPlace));

  if (value && typeof value === "object") {
    const objectValue = value as {
      places?: unknown;
      data?: unknown;
      content?: unknown;
    };

    if (Array.isArray(objectValue.places)) {
      return objectValue.places.map((place) => normalizePlace(place as RawPlace));
    }
    if (Array.isArray(objectValue.data)) {
      return objectValue.data.map((place) => normalizePlace(place as RawPlace));
    }
    if (Array.isArray(objectValue.content)) {
      return objectValue.content.map((place) => normalizePlace(place as RawPlace));
    }
  }

  return [];
}

function unwrapPlace(value: unknown): Place {
  if (value && typeof value === "object" && "data" in value && value.data) {
    return normalizePlace(value.data as RawPlace);
  }

  return normalizePlace(value as RawPlace);
}

export async function getPlaces(options?: string | GetPlacesOptions) {
  const params = new URLSearchParams();
  const mood = typeof options === "string" ? options : options?.mood;
  const userLat = typeof options === "string" ? undefined : options?.userLat;
  const userLon = typeof options === "string" ? undefined : options?.userLon;

  if (mood) params.set("mood", mood);
  if (typeof userLat === "number") params.set("userLat", String(userLat));
  if (typeof userLon === "number") params.set("userLon", String(userLon));

  const query = params.toString();
  const response = await apiRequest<unknown>(`/api/places${query ? `?${query}` : ""}`);

  return unwrapPlaces(response);
}

export async function getPlace(placeId: string | number, options?: GetPlaceOptions) {
  const params = new URLSearchParams();

  if (typeof options?.userLat === "number") params.set("userLat", String(options.userLat));
  if (typeof options?.userLon === "number") params.set("userLon", String(options.userLon));

  const query = params.toString();
  const response = await apiRequest<unknown>(
    `/api/places/${placeId}${query ? `?${query}` : ""}`,
  );
  return unwrapPlace(response);
}
