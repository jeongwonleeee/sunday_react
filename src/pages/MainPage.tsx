import { useEffect, useState } from "react";
import { BatteryFull, Heart, Signal, Wifi } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { createCourse } from "../api/courses";
import { getTodayDateString } from "../api/date";
import { getCurrentUserId } from "../api/http";
import { getPlaces } from "../api/places";
import type { Course, Place } from "../api/types";
import BottomTabBar from "../components/BottomTabBar";
import { saveCurrentCourseId, saveSelectedCourseStops, type CourseStop } from "../data/courseFlow";
import { mockPlaces, mockVisitedPlaces, USE_API_DATA } from "../data/mockPlaces";

const activityOptions = [
  {
    id: "calm",
    label: "담백한",
    icon: <RecommendMoodIcon src="/images/recommend-icon-1.svg" alt="담백한 아이콘" />,
  },
  {
    id: "sensory",
    label: "감각적인",
    icon: <RecommendMoodIcon src="/images/recommend-icon-2.svg" alt="감각적인 아이콘" />,
  },
  {
    id: "lively",
    label: "활기찬",
    icon: <RecommendMoodIcon src="/images/recommend-icon-3.svg" alt="활기찬 아이콘" />,
  },
  {
    id: "lazy",
    label: "일요일픽",
    icon: <RecommendMoodIcon src="/images/recommend-icon-4.svg" alt="일요일픽 아이콘" />,
  },
];

type VisitedPlace = {
  id: string;
  image: string;
  title: string;
  subtitle: string;
};

const visitedPlaces: VisitedPlace[] = mockVisitedPlaces;

export default function MainPage() {
  const navigate = useNavigate();
  const [isRecommendModalOpen, setIsRecommendModalOpen] = useState(false);
  const [selectedActivity, setSelectedActivity] = useState<string | null>(null);
  const [likedPlaces, setLikedPlaces] = useState<string[]>([]);
  const [recommendedPlaces, setRecommendedPlaces] = useState<Place[]>([]);
  const [isCreatingCourse, setIsCreatingCourse] = useState(false);
  const userName = localStorage.getItem("sunday-user-name")?.trim() || "사용자";

  useEffect(() => {
    const loadPlaces = async () => {
      if (!USE_API_DATA) {
        setRecommendedPlaces(mockPlaces.slice(0, 3));
        return;
      }

      try {
        const places = await getPlaces();
        setRecommendedPlaces(places.length ? places : mockPlaces);
      } catch {
        setRecommendedPlaces(mockPlaces);
      }
    };

    void loadPlaces();
  }, []);

  const toggleLikedPlace = (placeId: string) => {
    setLikedPlaces((current) =>
      current.includes(placeId)
        ? current.filter((id) => id !== placeId)
        : [...current, placeId],
    );
  };

  const handleCreateCourse = async (mood: string) => {
    if (isCreatingCourse) return;

    try {
      setIsCreatingCourse(true);
      setSelectedActivity(mood);

      if (!USE_API_DATA) {
        const nextCourseId = `mock-${Date.now()}`;
        const nextStops = toCourseStopsFromPlaces(mockPlaces);

        saveCurrentCourseId(nextCourseId);
        saveSelectedCourseStops(nextStops);
        setIsRecommendModalOpen(false);
        navigate("/course", { state: { courseId: nextCourseId } });
        return;
      }

      const userId = Number(getCurrentUserId() ?? 1);

      const course = await createCourse({
        userId,
        mood,
        date: getTodayDateString(),
      });
      const stops = toCourseStops(course);
      const nextCourseId = course.id || `local-${Date.now()}`;
      const nextStops = stops.length
        ? stops
        : toCourseStopsFromPlaces(recommendedPlaces.length ? recommendedPlaces : mockPlaces);

      saveCurrentCourseId(nextCourseId);
      saveSelectedCourseStops(nextStops);
      setIsRecommendModalOpen(false);
      navigate("/course", { state: { courseId: nextCourseId } });
    } catch {
      const nextCourseId = `local-${Date.now()}`;
      const nextStops = toCourseStopsFromPlaces(
        recommendedPlaces.length ? recommendedPlaces : mockPlaces,
      );

      saveCurrentCourseId(nextCourseId);
      saveSelectedCourseStops(nextStops);
      setIsRecommendModalOpen(false);
      navigate("/course", { state: { courseId: nextCourseId } });
    } finally {
      setIsCreatingCourse(false);
    }
  };

  return (
    <div className="page-bg">
      <div className="phone-frame relative overflow-hidden pb-[104px]">
        <div className="flex items-center justify-between px-1 pt-1 pb-5">
          <span className="text-[17px] font-semibold text-black">9:41</span>
          <div className="flex items-center gap-1 text-black">
            <Signal size={15} strokeWidth={2.2} />
            <Wifi size={15} strokeWidth={2.2} />
            <BatteryFull size={18} strokeWidth={2.2} />
          </div>
        </div>

        <section className="mb-6">
          <h1 className="mb-3 text-[22px] font-bold leading-none text-black">{userName}님</h1>
          <p className="mb-5 text-[18px] text-[#3f3f3f]">오늘도 가볍게 시작해볼까요?</p>
          <button
            type="button"
            onClick={() => setIsRecommendModalOpen(true)}
            className="h-[48px] w-full rounded-[10px] border border-[#7c7c7c] bg-transparent text-[14px] text-black transition hover:bg-black/3"
          >
            장소 추천 받기
          </button>
        </section>

        <section className="mb-8">
          <div className="relative h-[170px] overflow-hidden rounded-[10px] bg-[#d8ccc5]">
            <img
              src="/images/membership.png"
              alt="일요일 멤버십 혜택"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 px-4 py-4">
              <h2 className="text-[17px] font-bold text-[#1d1d1d]">일요일 멤버십 혜택</h2>
              <p className="mt-2 text-[15px] text-[#b16c35]">가까운 공간도 먼저 추천해드려요</p>
            </div>
          </div>
        </section>

        <section className="mb-8">
          <h3 className="mb-4 text-[16px] font-bold">
            <span className="text-[#b77743]">{userName}</span>
            <span className="text-black"> 님이 가볼 만한 장소</span>
          </h3>

          <div className="relative mb-6 h-[440px] overflow-hidden rounded-[12px]">
            <img src="/images/poster.png" alt="추천 포스터" className="h-full w-full object-cover" />

            <div className="absolute left-4 top-4 z-10">
              <p className="text-[22px] font-bold text-white drop-shadow-md">"쉽고 단순하게"</p>
            </div>

            <div className="absolute bottom-4 left-4 z-10">
              <p className="text-[13px] text-white drop-shadow">일요일 추천 코스 1박 3일</p>
            </div>
          </div>

          {visitedPlaces.length ? (
            <div className="space-y-3">
              {visitedPlaces.map((place) => (
                <VisitedPlaceItem
                  key={place.id}
                  id={String(place.id)}
                  image={place.image}
                  title={place.title}
                  subtitle={place.subtitle}
                  isLiked={likedPlaces.includes(place.id)}
                  onToggleLike={toggleLikedPlace}
                />
              ))}
            </div>
          ) : (
            <p className="text-[14px] text-[#8b8b8b]">아직 표시할 방문 장소가 없어요.</p>
          )}
        </section>

        <section className="pb-3">
          <h3 className="mb-4 text-[16px] font-bold">
            <span className="text-[#b77743]">{userName}</span>
            <span className="text-black"> 님을 위한 추천 장소</span>
          </h3>

          {recommendedPlaces.length ? (
            <div className="no-scrollbar flex gap-4 overflow-x-auto">
              {recommendedPlaces.map((place) => (
                <RecommendPlaceCard
                  key={place.id}
                  id={String(place.id)}
                  image={place.image ?? "/images/place1.png"}
                  name={place.name}
                />
              ))}
            </div>
          ) : (
            <p className="text-[14px] text-[#8b8b8b]">추천 장소를 불러오면 여기에 표시돼요.</p>
          )}
        </section>

        {isRecommendModalOpen ? (
          <div className="absolute inset-0 z-30 flex items-start justify-center bg-black/20 px-8 pt-[330px] backdrop-blur-[2px]">
            <div className="w-full">
              <div
                className="overflow-hidden rounded-[24px] bg-[#eef2f6] shadow-[0_20px_45px_rgba(0,0,0,0.18)]"
                role="dialog"
                aria-modal="true"
                aria-labelledby="recommend-modal-title"
              >
                <div className="border-b border-black/20 px-6 py-7 text-center">
                  <h2 id="recommend-modal-title" className="text-[18px] font-semibold text-black">
                    어떤 일요일을 원하시나요?
                  </h2>
                </div>

                <div className="grid grid-cols-2 gap-y-10 px-6 pb-7 pt-8">
                  {activityOptions.map((option) => {
                    const isSelected = selectedActivity === option.id;

                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => {
                          void handleCreateCourse(option.label);
                        }}
                        disabled={isCreatingCourse}
                        className="flex flex-col items-center text-center"
                      >
                        <div
                          className={`relative mb-5 flex h-[114px] w-[114px] items-center justify-center transition ${
                            isSelected ? "scale-[1.03] ring-2 ring-black/35" : ""
                          }`}
                        >
                          {option.icon}
                        </div>
                        <span className="text-[17px] font-medium text-black">{option.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsRecommendModalOpen(false)}
                className="mt-6 h-[58px] w-full rounded-[18px] bg-[#eef2f6] text-[18px] font-semibold text-black shadow-[0_14px_28px_rgba(0,0,0,0.12)]"
              >
                취소
              </button>
            </div>
          </div>
        ) : null}
        <BottomTabBar />
      </div>
    </div>
  );
}

type VisitedPlaceItemProps = {
  id: string;
  image: string;
  title: string;
  subtitle: string;
  isLiked: boolean;
  onToggleLike: (id: string) => void;
};

function VisitedPlaceItem({ id, image, title, subtitle, isLiked, onToggleLike }: VisitedPlaceItemProps) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-3">
        <img src={image} alt={title} className="h-[34px] w-[34px] rounded-[6px] object-cover" />
        <div>
          <p className="mb-1 text-[15px] leading-none text-black">{title}</p>
          <p className="text-[12px] text-[#8c8c8c]">{subtitle}</p>
        </div>
      </div>

      <button
        type="button"
        onClick={() => onToggleLike(id)}
        aria-pressed={isLiked}
        aria-label={isLiked ? "찜 취소" : "찜하기"}
        className={isLiked ? "text-[#d96b78]" : "text-[#2f2f2f]"}
      >
        <Heart size={20} strokeWidth={1.8} fill={isLiked ? "currentColor" : "none"} />
      </button>
    </div>
  );
}

type RecommendPlaceCardProps = {
  id: string;
  image: string;
  name: string;
};

function RecommendPlaceCard({ id, image, name }: RecommendPlaceCardProps) {
  return (
    <Link to={`/detail/${id}`} className="min-w-[104px] shrink-0 text-inherit no-underline">
      <div className="mb-2 h-[104px] w-[104px] overflow-hidden rounded-full">
        <img src={image} alt={name} className="h-full w-full object-cover" />
      </div>
      <p className="text-center text-[13px] text-black">{name}</p>
    </Link>
  );
}

function RecommendMoodIcon({ src, alt }: { src: string; alt: string }) {
  return <img src={src} alt={alt} className="h-[114px] w-[114px] object-contain" />;
}

function toCourseStops(course: Course): CourseStop[] {
  return course.places.map((place) => ({
    id: place.id,
    name: place.name,
    image: place.image ?? "/images/place1.png",
  }));
}

function toCourseStopsFromPlaces(places: Place[]): CourseStop[] {
  return places.slice(0, 3).map((place) => ({
    id: String(place.id),
    name: place.name,
    image: place.image ?? place.imageUrl ?? "/images/place1.png",
  }));
}
