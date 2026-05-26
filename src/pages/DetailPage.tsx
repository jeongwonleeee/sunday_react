import { useEffect, useState } from "react";
import { BatteryFull, ChevronLeft, Signal, Wifi } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { createCourse } from "../api/courses";
import { getTodayDateString } from "../api/date";
import { getCurrentUserId } from "../api/http";
import { getPlace } from "../api/places";
import { getPlaceReviews } from "../api/reviews";
import type { Place, Review } from "../api/types";
import BottomTabBar from "../components/BottomTabBar";
import { saveCurrentCourseId, saveSelectedCourseStops } from "../data/courseFlow";

const DETAIL_HERO_IMAGE = "/images/detail-temple.svg";

function DetailPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [place, setPlace] = useState<Place | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreatingCourse, setIsCreatingCourse] = useState(false);

  useEffect(() => {
    const loadPlace = async () => {
      if (!id) {
        setIsLoading(false);
        return;
      }

      try {
        const [placeResponse, reviewResponse] = await Promise.all([
          getPlace(id),
          getPlaceReviews(id).catch(() => []),
        ]);

        setPlace(placeResponse);
        setReviews(
          reviewResponse.length
            ? reviewResponse
            : (placeResponse.bestReviews ?? []).map((review) => ({
                id: review.id !== undefined ? String(review.id) : undefined,
                placeId: String(placeResponse.id),
                mood: undefined,
                sentence: review.comment ?? "",
              })),
        );
      } catch {
        setPlace(null);
      } finally {
        setIsLoading(false);
      }
    };

    void loadPlace();
  }, [id]);

  const handleCreateCourse = async () => {
    if (!place || isCreatingCourse) return;

    try {
      setIsCreatingCourse(true);
      localStorage.setItem("sunday-current-place-name", place.name);
      const userId = Number(getCurrentUserId());

      if (!Number.isFinite(userId)) {
        throw new Error("로그인 정보가 없어요.");
      }

      const course = await createCourse({
        userId,
        mood: place.mood ?? "담백한",
        date: getTodayDateString(),
      });

      if (course.id) {
        saveCurrentCourseId(course.id);
      }

      saveSelectedCourseStops(
        course.places.map((coursePlace) => ({
          id: coursePlace.id,
          name: coursePlace.name,
          image: coursePlace.image ?? "/images/place1.png",
        })),
      );

      navigate("/course", { state: { courseId: course.id, placeName: place.name } });
    } catch {
      navigate("/course", { state: { placeName: place.name } });
    } finally {
      setIsCreatingCourse(false);
    }
  };

  if (isLoading) {
    return (
      <div className="page-bg">
        <div className="phone-frame flex flex-col items-center justify-center gap-4 bg-[#edf1f5] text-center">
          <p className="text-[18px] font-semibold text-black">장소 정보를 불러오는 중이에요.</p>
        </div>
      </div>
    );
  }

  if (!place) {
    return (
      <div className="page-bg">
        <div className="phone-frame flex flex-col items-center justify-center gap-4 bg-[#edf1f5] text-center">
          <p className="text-[18px] font-semibold text-black">
            장소 정보를 찾지 못했어요.
          </p>
          <Link
            to="/home"
            className="rounded-[12px] border border-black/20 px-5 py-3 text-[14px] text-black no-underline"
          >
            메인으로 돌아가기
          </Link>
        </div>
      </div>
    );
  }

  const feelings = place.feelings ?? [];

  return (
    <div className="page-bg">
      <div className="phone-frame relative bg-[#edf1f5] px-0 pb-[96px]">
        <div className="px-4 pt-[calc(env(safe-area-inset-top)+8px)]">
          <div className="flex items-center justify-between px-1 pt-1 pb-5">
            <span className="text-[17px] font-semibold text-black">9:41</span>
            <div className="flex items-center gap-1 text-black">
              <Signal size={15} strokeWidth={2.2} />
              <Wifi size={15} strokeWidth={2.2} />
              <BatteryFull size={18} strokeWidth={2.2} />
            </div>
          </div>

          <div className="relative mb-4 flex items-center justify-center">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="absolute left-0 flex h-8 w-8 items-center justify-center text-black"
              aria-label="뒤로 가기"
            >
              <ChevronLeft size={22} strokeWidth={2.2} />
            </button>
            <h1 className="text-[18px] font-semibold text-black">{place.shortName ?? place.name}</h1>
          </div>
        </div>

        <img
          src={place.heroImage ?? place.image ?? DETAIL_HERO_IMAGE}
          alt={place.name}
          className="h-[530px] w-full object-cover"
        />

        <div className="bg-[#edf1f5] px-4 py-5">
          <h2 className="text-[17px] font-semibold text-black">{place.heading ?? place.name}</h2>
          <p className="mt-3 text-[10px] tracking-[-0.02em] text-[#8b8b8b]">
            {(place.tags ?? []).map((tag) => `#${tag}`).join(" ")}
          </p>

          <button
            type="button"
            onClick={handleCreateCourse}
            disabled={isCreatingCourse}
            className="mt-5 flex h-[48px] w-full items-center justify-center rounded-[10px] border border-[#6d6d6d] bg-transparent text-[13px] text-black no-underline"
          >
            {isCreatingCourse ? "코스 생성 중..." : "오늘의 코스 받기"}
          </button>
        </div>

        <section className="border-t border-black/10 bg-[#edf1f5] px-4 pt-5 pb-10">
          <h3 className="mb-4 text-[13px] font-semibold text-black">
            {place.highlightTitle ?? "추천 포인트"}
          </h3>
          <div className="mb-7 space-y-1 text-[11px] leading-[1.55] text-[#6f6f6f]">
            {(place.highlightDescription ?? []).map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>

          <h3 className="mb-5 text-[13px] font-semibold text-black">가졌던 일요일</h3>

          <div className="space-y-8">
            {feelings.map((feeling, index) => (
              <div key={`${feeling.title}-${index}`} className="flex gap-5">
                <div className="flex h-[70px] w-[70px] shrink-0 items-center justify-center">
                  <img
                    src={feeling.iconUrl ?? `/images/detail-feeling-${(index % 3) + 1}.svg`}
                    alt=""
                    className="h-[64px] w-[64px] object-contain"
                  />
                </div>
                <div className="pt-1">
                  {index === 0 ? (
                    <div className="mb-1 flex items-end gap-3">
                      <span className="text-[28px] font-medium leading-none text-black">
                        {place.sundayScore ?? "0%"}
                      </span>
                      <span className="text-[12px] text-[#444]">
                        {place.sundayOwner ?? "사용자"}이 가졌던 일요일
                      </span>
                    </div>
                  ) : null}
                  <p className="mb-1 text-[16px] font-medium text-black">{feeling.title}</p>
                  {index !== 0 ? <p className="mb-1 text-[12px] text-[#444]">{feeling.author}</p> : null}
                  <p className="max-w-[220px] text-[12px] leading-[1.55] text-[#444]">
                    {feeling.description}
                  </p>
                </div>
              </div>
            ))}

            {feelings.length === 0 && reviews.length === 0 ? (
              <p className="text-[12px] text-[#777]">아직 등록된 리뷰가 없어요.</p>
            ) : null}

            {reviews.map((review, index) => (
              <div key={review.id ?? `${review.placeId}-${index}`} className="text-[12px] leading-[1.55] text-[#444]">
                {review.sentence}
              </div>
            ))}
          </div>
        </section>

        <BottomTabBar />
      </div>
    </div>
  );
}

export default DetailPage;
