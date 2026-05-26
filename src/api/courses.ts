import { apiRequest } from "./http";
import type { Course, CoursePlace } from "./types";

type RawCourse = Partial<Course> & {
  courseId?: string | number;
};

type RawCoursePlace = Partial<CoursePlace> & {
  placeId?: string | number;
  placeName?: string;
  imageUrl?: string;
};

function normalizeCoursePlace(place: RawCoursePlace): CoursePlace {
  const id = place.id ?? place.placeId ?? "";
  const name = place.name ?? place.placeName ?? "";

  return {
    ...place,
    id: String(id),
    name,
    image: place.image ?? place.imageUrl,
  };
}

function normalizeCourse(value: unknown): Course {
  const raw =
    value && typeof value === "object" && "data" in value && typeof value.data === "object"
      ? value.data
      : value;
  const course = raw && typeof raw === "object" ? (raw as RawCourse) : {};
  const id = course.id ?? course.courseId ?? "";

  return {
    id: String(id),
    title: course.title,
    mood: course.mood,
    date: course.date,
    completed: course.completed,
    places: Array.isArray(course.places)
      ? course.places
          .map((place) => normalizeCoursePlace(place as RawCoursePlace))
          .sort((a, b) => (a.slotOrder ?? 0) - (b.slotOrder ?? 0))
      : [],
  };
}

export async function createCourse(payload: {
  userId: number;
  mood: string;
  date: string;
}) {
  const response = await apiRequest<unknown>("/api/courses", {
    method: "POST",
    body: payload,
  });

  return normalizeCourse(response);
}

export async function getCourse(courseId: string) {
  const response = await apiRequest<unknown>(`/api/courses/${courseId}`);
  return normalizeCourse(response);
}

export async function addPlaceToCourse(courseId: string, placeId: string | number, slotOrder: number) {
  const response = await apiRequest<unknown>(`/api/courses/${courseId}/places`, {
    method: "POST",
    body: {
      placeId: Number(placeId),
      slotOrder,
    },
  });

  return normalizeCourse(response);
}

export async function completeCourse(courseId: string) {
  const response = await apiRequest<unknown>(`/api/courses/${courseId}/complete`, {
    method: "PATCH",
  });

  return normalizeCourse(response);
}
