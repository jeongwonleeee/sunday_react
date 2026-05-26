export type CourseStop = {
  id: string;
  name: string;
  image: string;
};

export type ActiveCourseSession = {
  courseId?: string;
  stops: CourseStop[];
  arrivedStopIds: string[];
};

const SELECTED_COURSE_STOPS_KEY = "sunday-selected-course-stops";
const ACTIVE_COURSE_SESSION_KEY = "sunday-active-course-session";
const CURRENT_COURSE_ID_KEY = "sunday-current-course-id";

function safeParse<T>(rawValue: string | null): T | null {
  if (!rawValue) return null;

  try {
    return JSON.parse(rawValue) as T;
  } catch {
    return null;
  }
}

function normalizeStops(value: unknown): CourseStop[] {
  if (!Array.isArray(value)) return [];

  return value
    .map((item) => {
      if (!item || typeof item !== "object") return null;

      const candidate = item as Partial<CourseStop>;

      if (
        typeof candidate.id !== "string" ||
        typeof candidate.name !== "string" ||
        typeof candidate.image !== "string"
      ) {
        return null;
      }

      return {
        id: candidate.id,
        name: candidate.name,
        image: candidate.image,
      };
    })
    .filter((item): item is CourseStop => item !== null);
}

export function getSelectedCourseStops(fallbackPlaceName?: string): CourseStop[] {
  void fallbackPlaceName;

  const stored = safeParse<unknown>(localStorage.getItem(SELECTED_COURSE_STOPS_KEY));
  const normalizedStops = normalizeStops(stored);

  if (normalizedStops.length > 0) {
    return normalizedStops;
  }

  return [];
}

export function saveSelectedCourseStops(stops: CourseStop[]) {
  localStorage.setItem(SELECTED_COURSE_STOPS_KEY, JSON.stringify(stops));
}

export function getCurrentCourseId() {
  return localStorage.getItem(CURRENT_COURSE_ID_KEY) ?? undefined;
}

export function saveCurrentCourseId(courseId: string) {
  localStorage.setItem(CURRENT_COURSE_ID_KEY, courseId);
}

export function getActiveCourseSession(fallbackPlaceName?: string): ActiveCourseSession {
  const stored = safeParse<unknown>(localStorage.getItem(ACTIVE_COURSE_SESSION_KEY));

  if (stored && typeof stored === "object") {
    const candidate = stored as {
      courseId?: unknown;
      stops?: unknown;
      arrivedStopIds?: unknown;
    };
    const stops = normalizeStops(candidate.stops);
    const arrivedStopIds = Array.isArray(candidate.arrivedStopIds)
      ? candidate.arrivedStopIds.filter((item): item is string => typeof item === "string")
      : [];

    if (stops.length > 0) {
      return {
        courseId:
          typeof candidate.courseId === "string"
            ? candidate.courseId
            : getCurrentCourseId(),
        stops,
        arrivedStopIds,
      };
    }
  }

  return {
    courseId: getCurrentCourseId(),
    stops: getSelectedCourseStops(fallbackPlaceName),
    arrivedStopIds: [],
  };
}

export function saveActiveCourseSession(session: ActiveCourseSession) {
  localStorage.setItem(ACTIVE_COURSE_SESSION_KEY, JSON.stringify(session));
}

export function clearActiveCourseSession() {
  localStorage.removeItem(ACTIVE_COURSE_SESSION_KEY);
  localStorage.removeItem(CURRENT_COURSE_ID_KEY);
}
