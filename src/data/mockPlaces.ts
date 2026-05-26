import type { Place } from "../api/types";
import type { CourseStop } from "./courseFlow";

export const USE_API_DATA = false;

export const mockPlaces: Place[] = [
  {
    id: "cheongdo-unmunsa",
    name: "청도 사리암 운문사",
    shortName: "운문사",
    image: "/images/place1.png",
    heroImage: "/images/detail-temple.svg",
    heading: "청도 사리암 운문사",
    mood: "맑음",
    tags: ["조용한", "깨끗한", "공기좋은", "절", "힐링", "사찰음식"],
    highlightTitle: "이런 분들께 강추",
    highlightDescription: [
      "조용한 절에서",
      "사찰 음식을 먹으며 좀 쉬고 싶은 분들께 강추!",
      "차분한 장소에서 조용한 음악감상과 함께 힐링해보세요",
    ],
    sundayScore: "67%",
    sundayOwner: "dongyuyoun",
    feelings: [
      {
        title: "힐링, 치유",
        author: "dongyuyoun",
        description: "천천히 쉬어가기 좋은 고요한 시간",
        iconUrl: "/images/detail-feeling-1.svg",
      },
      {
        title: "흐림",
        author: "nohayoun",
        description: "날씨가 흐렸지만 나름 힐링했습니다",
        iconUrl: "/images/detail-feeling-2.svg",
      },
      {
        title: "맑음",
        author: "dongyuyoun",
        description: "담백하고 조용한 장소에서 마음정리하기 최고였습니다",
        iconUrl: "/images/detail-feeling-3.svg",
      },
    ],
  },
  {
    id: "daegu-modern-street",
    name: "대구 근대골목",
    shortName: "근대골목",
    image: "/images/place2.png",
    heroImage: "/images/place2.png",
    heading: "대구 근대골목",
    mood: "감각적인",
    tags: ["골목", "사진", "산책"],
    highlightTitle: "이런 분들께 강추",
    highlightDescription: [
      "골목마다 다른 표정이 있어 가볍게 둘러보기 좋아요.",
      "사진을 찍으며 천천히 걸을 수 있는 코스예요.",
    ],
    sundayScore: "82%",
    sundayOwner: "jungwon",
    feelings: [
      {
        title: "특별하지만 편안한 길",
        author: "jungwon",
        description: "작은 골목만으로도 여행하는 기분이 들어요.",
        iconUrl: "/images/detail-feeling-2.svg",
      },
    ],
  },
  {
    id: "suseong-lake",
    name: "수성 이월드",
    shortName: "수성 이월드",
    image: "/images/place3.png",
    heroImage: "/images/place3.png",
    heading: "수성 이월드",
    mood: "활기찬",
    tags: ["산책", "휴식", "가벼운"],
    highlightTitle: "이런 분들께 강추",
    highlightDescription: [
      "멀리 이동하지 않아도 기분 전환하기 좋아요.",
      "가볍게 걷고 쉬어가기 좋은 일요일 장소예요.",
    ],
    sundayScore: "79%",
    sundayOwner: "jungwon",
    feelings: [
      {
        title: "가볍게 환기되는 시간",
        author: "jungwon",
        description: "짧은 외출만으로도 하루의 분위기가 바뀌어요.",
        iconUrl: "/images/detail-feeling-3.svg",
      },
    ],
  },
  {
    id: "daejeon-sungsimdang",
    name: "대전 성심당",
    shortName: "성심당",
    image: "/images/thumb1.png",
    heroImage: "/images/thumb1.png",
    heading: "대전 성심당",
    mood: "담백한",
    tags: ["빵집", "대전", "조용한"],
    highlightTitle: "이런 분들께 강추",
    highlightDescription: ["익숙한 공간에서 편안한 시간을 보내기 좋아요."],
    sundayScore: "84%",
    sundayOwner: "jungwon",
    feelings: [
      {
        title: "달콤한 일요일",
        author: "jungwon",
        description: "분위기 좋은 시간 안에 머물기 좋은 장소예요.",
        iconUrl: "/images/detail-feeling-1.svg",
      },
    ],
  },
  {
    id: "cheondo-imunsa",
    name: "천도 이문사",
    shortName: "이문사",
    image: "/images/thumb2.png",
    heroImage: "/images/thumb2.png",
    heading: "천도 이문사",
    mood: "담백한",
    tags: ["휴식", "조용한", "산책"],
    highlightTitle: "이런 분들께 강추",
    highlightDescription: ["조용하고 쉬고 싶을 때 부담 없이 들르기 좋아요."],
    sundayScore: "80%",
    sundayOwner: "jungwon",
    feelings: [
      {
        title: "느린 휴식",
        author: "jungwon",
        description: "무리하지 않고 하루를 천천히 보내게 해줘요.",
        iconUrl: "/images/detail-feeling-2.svg",
      },
    ],
  },
];

export const mockVisitedPlaces = [
  {
    id: "daejeon-sungsimdang",
    image: "/images/thumb1.png",
    title: "대전 성심당",
    subtitle: "잔잔한 분위기에서 보내는 조용한 시간",
  },
  {
    id: "cheondo-imunsa",
    image: "/images/thumb2.png",
    title: "천도 이문사",
    subtitle: "차분하게 머물기 좋은 장소",
  },
];

export function getMockPlace(id: string | number) {
  return mockPlaces.find((place) => String(place.id) === String(id)) ?? null;
}

export function getMockCourseStops(limit = 3): CourseStop[] {
  return mockPlaces.slice(0, limit).map((place) => ({
    id: String(place.id),
    name: place.name,
    image: place.image ?? "/images/place1.png",
  }));
}
