import type { ReactNode } from "react";

type PlaceFeeling = {
  title: string;
  author: string;
  description: string;
  icon: ReactNode;
};

export type PlaceDetail = {
  id: string;
  name: string;
  shortName: string;
  image: string;
  heroImage: string;
  heading: string;
  tags: string[];
  highlightTitle: string;
  highlightDescription: string[];
  sundayScore: string;
  sundayOwner: string;
  feelings: PlaceFeeling[];
};

export const recommendedPlaces: PlaceDetail[] = [];

export function getPlaceById(id: string) {
  return recommendedPlaces.find((place) => place.id === id);
}
