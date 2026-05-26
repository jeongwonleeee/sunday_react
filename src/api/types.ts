export type AuthUser = {
  id: string | number;
  name?: string;
  nickname?: string;
  phoneNumber?: string;
  profileImageUrl?: string | null;
};

export type AuthResult = {
  token?: string;
  accessToken?: string;
  user?: AuthUser;
  userId?: string | number;
  nickname?: string;
  profileImageUrl?: string | null;
  verificationToken?: string;
  isNewUser?: boolean;
};

export type Place = {
  id: string | number;
  name: string;
  mood?: string;
  imageUrl?: string;
  healingScore?: number;
  recommendTarget?: string;
  address?: string;
  latitude?: number;
  longitude?: number;
  distanceKm?: number;
  bestReviews?: Array<{
    id?: string | number;
    authorNickname?: string;
    mood?: string;
    comment?: string;
    createdAt?: string;
  }>;
  shortName?: string;
  image?: string;
  heroImage?: string;
  heading?: string;
  tags?: string[];
  highlightTitle?: string;
  highlightDescription?: string[];
  sundayScore?: string;
  sundayOwner?: string;
  feelings?: Array<{
    title: string;
    author?: string;
    description?: string;
    iconUrl?: string;
  }>;
};

export type CoursePlace = {
  id: string;
  name: string;
  image?: string;
  placeId?: string | number;
  placeName?: string;
  imageUrl?: string;
  healingScore?: number;
  slotOrder?: number;
};

export type Course = {
  id: string;
  title?: string;
  mood?: string;
  date?: string;
  places: CoursePlace[];
  completed?: boolean;
};

export type Review = {
  id?: string | number;
  userId?: string | number;
  placeId: string | number;
  courseId?: string | number | null;
  authorNickname?: string;
  mood?: string;
  comment?: string;
  sentence?: string;
  createdAt?: string;
};

export type MyPageSummary = {
  nickname?: string;
  profileImageUrl?: string;
  visitCount?: number;
  stampCount?: number;
  representMood?: string;
  moodRatio?: Record<string, number>;
};
export type MyPageRecord = {
  placeId: string | number;
  placeName: string;
  imageUrl?: string;
  mood?: string;
  comment?: string;
  arrivedAt?: string;
};

export type MyPageRecords = {
  visitCount?: number;
  stampCount?: number;
  representMood?: string;
  records?: MyPageRecord[];
};
