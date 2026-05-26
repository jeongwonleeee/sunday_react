import { useEffect, useState } from "react";
import { BatteryFull, Signal, Wifi } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { createCourse } from "../api/courses";
import { getTodayDateString } from "../api/date";
import { getCurrentUserId } from "../api/http";
import { getPlace } from "../api/places";
import { getPlaceReviews } from "../api/reviews";
import type { Place, Review } from "../api/types";
import BottomTabBar from "../components/BottomTabBar";
import { saveCurrentCourseId, saveSelectedCourseStops } from "../data/courseFlow";
import { getMockCourseStops, getMockPlace, USE_API_DATA } from "../data/mockPlaces";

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

      if (!USE_API_DATA) {
        setPlace(getMockPlace(id));
        setReviews([]);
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
                mood: review.mood,
                sentence: review.comment ?? "",
                authorNickname: review.authorNickname,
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

      if (!USE_API_DATA) {
        const nextCourseId = `mock-${Date.now()}`;

        saveCurrentCourseId(nextCourseId);
        saveSelectedCourseStops([
          {
            id: String(place.id),
            name: place.name,
            image: place.image ?? "/images/place1.png",
          },
          ...getMockCourseStops().filter((stop) => stop.id !== String(place.id)),
        ]);
        navigate("/course", { state: { courseId: nextCourseId, placeName: place.name } });
        return;
      }

      const userId = Number(getCurrentUserId() ?? 1);
      const course = await createCourse({
        userId,
        mood: place.mood ?? "맑음",
        date: getTodayDateString(),
      });

      if (course.id) {
        saveCurrentCourseId(course.id);
      }

      saveSelectedCourseStops(
        course.places.map((coursePlace) => ({
          id: coursePlace.id,
          name: coursePlace.name,
          image: coursePlace.image ?? coursePlace.imageUrl ?? "/images/place1.png",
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
        <div className="phone-frame flex flex-col items-center justify-center bg-[#edf1f5] text-center">
          <p className="text-[18px] font-semibold text-black">장소 정보를 불러오는 중이에요.</p>
        </div>
      </div>
    );
  }

  if (!place) {
    return (
      <div className="page-bg">
        <div className="phone-frame flex flex-col items-center justify-center gap-4 bg-[#edf1f5] text-center">
          <p className="text-[18px] font-semibold text-black">장소 정보를 찾지 못했어요.</p>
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
  const heroImage = place.heroImage ?? place.image ?? place.imageUrl ?? DETAIL_HERO_IMAGE;

  return (
    <div className="page-bg">
      <div className="phone-frame relative overflow-hidden bg-[#edf1f5] px-0 pb-[86px]">
        <div className="px-4 pt-[calc(env(safe-area-inset-top)+8px)]">
          <div className="flex items-center justify-between px-1 pt-1 pb-3">
            <span className="text-[17px] font-semibold text-black">9:41</span>
            <div className="flex items-center gap-1 text-black">
              <Signal size={15} strokeWidth={2.2} />
              <Wifi size={15} strokeWidth={2.2} />
              <BatteryFull size={18} strokeWidth={2.2} />
            </div>
          </div>
        </div>

        <div className="h-full overflow-y-auto px-4 pb-5">
          <div className="overflow-hidden rounded-t-[8px]">
            <img src={heroImage} alt={place.name} className="h-auto w-full object-contain" />
          </div>

          <section className="bg-[#edf1f5] pt-6">
            <h1 className="text-[19px] font-bold leading-tight text-black">
              {place.heading ?? place.name}
            </h1>
            <p className="mt-4 text-[10px] leading-[1.7] text-[#6f6f6f]">
              {(place.tags ?? []).map((tag) => `#${tag}`).join(" ")}
            </p>

            <button
              type="button"
              onClick={handleCreateCourse}
              disabled={isCreatingCourse}
              className="mt-6 flex h-[48px] w-full items-center justify-center rounded-[9px] border border-[#757575] bg-transparent text-[14px] font-semibold text-[#303030] disabled:opacity-60"
            >
              {isCreatingCourse ? "코스 만드는 중..." : "오늘의 코스 받기"}
            </button>
          </section>

          <section className="mt-10">
            <h2 className="text-[15px] font-bold text-black">
              {place.highlightTitle ?? "이런 분들께 강추"}
            </h2>
            <div className="mt-5 space-y-2 text-[12px] leading-[1.55] text-[#4d4d4d]">
              {(place.highlightDescription ?? []).map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
          </section>

          <section className="mt-10">
            <h2 className="text-[15px] font-bold text-black">가졌던 일요일</h2>

            <div className="mt-7 space-y-8">
              {feelings.map((feeling, index) => (
                <FeelingItem
                  key={`${feeling.title}-${index}`}
                  feeling={feeling}
                  score={index === 0 ? place.sundayScore : undefined}
                  owner={index === 0 ? place.sundayOwner : undefined}
                  fallbackIcon={`/images/detail-feeling-${(index % 3) + 1}.svg`}
                />
              ))}

              {reviews.map((review, index) => (
                <ReviewItem key={review.id ?? `${review.placeId}-${index}`} review={review} />
              ))}

              {feelings.length === 0 && reviews.length === 0 ? (
                <p className="text-[12px] text-[#777]">아직 등록된 후기가 없어요.</p>
              ) : null}
            </div>
          </section>
        </div>

        <BottomTabBar />
      </div>
    </div>
  );
}

type Feeling = NonNullable<Place["feelings"]>[number];

function FeelingItem({
  feeling,
  score,
  owner,
  fallbackIcon,
}: {
  feeling: Feeling;
  score?: string;
  owner?: string;
  fallbackIcon: string;
}) {
  return (
    <article className="flex gap-6">
      <div className="flex h-[70px] w-[70px] shrink-0 items-center justify-center">
        <img
          src={feeling.iconUrl ?? fallbackIcon}
          alt=""
          className="h-[64px] w-[64px] object-contain"
        />
      </div>
      <div className="min-w-0 pt-1">
        {score ? (
          <div className="mb-2 flex flex-wrap items-end gap-x-4 gap-y-1">
            <span className="text-[30px] font-semibold leading-none text-black">{score}</span>
            <span className="pb-[2px] text-[12px] font-semibold text-[#4d4d4d]">
              {owner} 님이 가졌던 일요일
            </span>
          </div>
        ) : null}
        <p className="mb-1 text-[17px] font-semibold leading-tight text-black">{feeling.title}</p>
        {score ? null : <p className="mb-1 text-[12px] font-semibold text-[#4d4d4d]">{feeling.author} 님</p>}
        {feeling.description ? (
          <p className="text-[12px] leading-[1.55] text-[#4d4d4d]">{feeling.description}</p>
        ) : null}
      </div>
    </article>
  );
}

function ReviewItem({ review }: { review: Review }) {
  return (
    <article className="text-[12px] leading-[1.55] text-[#4d4d4d]">
      {review.mood ? <p className="mb-1 text-[17px] font-semibold text-black">{review.mood}</p> : null}
      {review.authorNickname ? (
        <p className="mb-1 font-semibold text-[#4d4d4d]">{review.authorNickname} 님</p>
      ) : null}
      <p>{review.sentence ?? review.comment}</p>
    </article>
  );
}

export default DetailPage;
