import { useMemo, useState } from "react";
import { BatteryFull, Check, MapPin, Signal, Wifi } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { completeCourse } from "../api/courses";
import { getCurrentUserId } from "../api/http";
import { getCurrentLocation } from "../api/location";
import { arriveVisit } from "../api/visits";
import BottomTabBar from "../components/BottomTabBar";
import { getActiveCourseSession, getCurrentCourseId, saveActiveCourseSession, type CourseStop } from "../data/courseFlow";

type MapLocationState = {
  courseId?: string;
  placeName?: string;
  stops?: CourseStop[];
};

type PopupState =
  | {
      type: "arrival";
      stop: CourseStop;
    }
  | {
      type: "course-complete";
      stop: CourseStop;
      totalCount: number;
    };

const markerPositions = [
  { left: "11%", top: "30%" },
  { left: "45%", top: "47%" },
  { left: "69%", top: "21%" },
  { left: "26%", top: "63%" },
];

function MapPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const state = (location.state as MapLocationState | null) ?? null;
  const courseId = state?.courseId ?? getCurrentCourseId();
  const fallbackPlaceName =
    state?.placeName?.trim() ||
    localStorage.getItem("sunday-current-place-name")?.trim() ||
    "오늘의 코스";
  const [session, setSession] = useState(() => {
    const storedSession = getActiveCourseSession(fallbackPlaceName);

    if (state?.stops?.length) {
      return {
        stops: state.stops,
        courseId,
        arrivedStopIds: storedSession.arrivedStopIds,
      };
    }

    return storedSession;
  });
  const [popup, setPopup] = useState<PopupState | null>(null);

  const nextStop = useMemo(
    () => session.stops.find((stop) => !session.arrivedStopIds.includes(stop.id)),
    [session.arrivedStopIds, session.stops],
  );

  const handleArriveStop = async (stop: CourseStop) => {
    if (session.arrivedStopIds.includes(stop.id)) {
      return;
    }

    const nextArrivedStopIds = [...session.arrivedStopIds, stop.id];
    const nextSession = {
      ...session,
      arrivedStopIds: nextArrivedStopIds,
    };

    setSession(nextSession);
    saveActiveCourseSession(nextSession);
    localStorage.setItem("sunday-current-place-name", stop.name);

    try {
      const userId = Number(getCurrentUserId());
      const location = await getCurrentLocation();

      if (!Number.isFinite(userId)) {
        throw new Error("로그인 정보가 없어요.");
      }

      await arriveVisit({
        userId,
        placeId: Number(stop.id),
        courseId: courseId ? Number(courseId) : null,
        ...location,
      });
    } catch {
      // 도착 인증 실패 시에도 로컬 진행 상태는 유지해서 사용자가 흐름을 잃지 않게 둡니다.
    }

    const isLastStop = nextArrivedStopIds.length === session.stops.length;

    setPopup(
      isLastStop
        ? { type: "course-complete", stop, totalCount: session.stops.length }
        : { type: "arrival", stop },
    );
  };

  const handleOpenReview = async () => {
    if (courseId) {
      try {
        await completeCourse(courseId);
      } catch {
        // 완료 처리 실패는 리뷰 작성 진입을 막지 않습니다.
      }
    }

    navigate("/review/write", { state: { courseId, stops: session.stops } });
  };

  return (
    <div className="page-bg">
      <div className="phone-frame relative flex min-h-screen flex-col overflow-hidden bg-[#edf1f5] px-0 pb-[104px]">
        <div className="px-4 pt-[calc(env(safe-area-inset-top)+8px)]">
          <div className="flex items-center justify-between px-1 pt-1 pb-5">
            <span className="text-[17px] font-semibold text-black">9:41</span>
            <div className="flex items-center gap-1 text-black">
              <Signal size={15} strokeWidth={2.2} />
              <Wifi size={15} strokeWidth={2.2} />
              <BatteryFull size={18} strokeWidth={2.2} />
            </div>
          </div>
        </div>

        <div className="relative flex-1 overflow-hidden">
          <img
            src="/images/course-map-base.svg"
            alt="지도 배경"
            className="h-full w-full object-cover"
          />

          <img
            src="/images/course-map-overlay.svg"
            alt=""
            aria-hidden="true"
            className="absolute left-[14px] top-[166px] w-[238px]"
          />

          {session.stops.map((stop, index) => {
            const isArrived = session.arrivedStopIds.includes(stop.id);
            const isNext = nextStop?.id === stop.id;
            const position = markerPositions[index % markerPositions.length];

            return (
              <button
                key={stop.id}
                type="button"
                onClick={() => handleArriveStop(stop)}
                disabled={!isNext}
                className={`absolute z-20 flex w-[94px] -translate-x-1/2 -translate-y-1/2 flex-col items-center ${
                  isNext ? "" : "cursor-default"
                }`}
                style={position}
              >
                <div
                  className={`flex h-[48px] w-[48px] items-center justify-center rounded-full border shadow-[0_10px_22px_rgba(0,0,0,0.16)] ${
                    isArrived
                      ? "border-[#d6bf52] bg-[#f6e17a]"
                      : isNext
                        ? "border-[#5c5c5c] bg-white"
                        : "border-[#d1d6de] bg-[#eef1f5]"
                  }`}
                >
                  {isArrived ? <Check size={22} strokeWidth={2.8} className="text-[#7d4a18]" /> : <MapPin size={20} strokeWidth={2.2} className="text-[#222]" />}
                </div>
                <span className="mt-2 rounded-full bg-white/92 px-2.5 py-1 text-[10px] font-medium text-[#252525] shadow-[0_6px_14px_rgba(0,0,0,0.08)]">
                  {stop.name}
                </span>
              </button>
            );
          })}
        </div>

        <section className="border-t border-black/5 bg-white px-5 py-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[12px] font-medium text-[#8b8f94]">현재 진행 중인 코스</p>
              <p className="mt-1 text-[18px] font-semibold text-black">{fallbackPlaceName}</p>
            </div>
            <div className="rounded-full bg-[#f4f0e3] px-4 py-2 text-[13px] font-semibold text-[#6f5d45]">
              {session.arrivedStopIds.length} / {session.stops.length}
            </div>
          </div>

          <div className="mt-4 rounded-[22px] bg-[#f6f8fb] px-4 py-4">
            <p className="text-[12px] font-medium text-[#8b8f94]">다음 도착 장소</p>
            <p className="mt-1 text-[17px] font-semibold text-black">
              {nextStop ? nextStop.name : "모든 장소 도착 완료"}
            </p>
            <p className="mt-2 text-[12px] leading-[1.5] text-[#7c7f84]">
              실제 서비스에서는 도착 감지 시 자동 팝업이 뜨고, 지금은 다음 장소 마커를 누르면 그 흐름을 바로 확인할 수 있어요.
            </p>
          </div>
        </section>

        {popup ? (
          <div className="absolute inset-0 z-40 flex items-end bg-black/20 px-5 pb-[calc(env(safe-area-inset-bottom)+116px)] backdrop-blur-[2px]">
            <div className="w-full rounded-[28px] bg-white px-6 pb-6 pt-7 shadow-[0_24px_48px_rgba(0,0,0,0.18)]">
              {popup.type === "arrival" ? (
                <>
                  <p className="text-[13px] font-medium text-[#9c907c]">도착 완료</p>
                  <h2 className="mt-2 text-[24px] font-semibold tracking-[-0.04em] text-black">
                    {popup.stop.name}
                  </h2>
                  <p className="mt-3 text-[14px] leading-[1.6] text-[#6f6f6f]">
                    장소 도착이 자동으로 기록됐어요. 다음 장소까지 이어서 걸어볼까요?
                  </p>
                  <button
                    type="button"
                    onClick={() => setPopup(null)}
                    className="mt-6 h-[54px] w-full rounded-[16px] border border-[#444] bg-transparent text-[16px] font-semibold text-black"
                  >
                    다음 장소 보기
                  </button>
                </>
              ) : (
                <>
                  <p className="text-[13px] font-medium text-[#9c907c]">코스 완료</p>
                  <h2 className="mt-2 text-[24px] font-semibold tracking-[-0.04em] text-black">
                    선택한 {popup.totalCount}곳을 모두 돌았어요
                  </h2>
                  <p className="mt-3 text-[14px] leading-[1.6] text-[#6f6f6f]">
                    마지막 장소인 {popup.stop.name}까지 도착했어요. 이제 장소별 리뷰 카드를 넘기며 코스를 정리해보세요.
                  </p>
                  <button
                    type="button"
                    onClick={handleOpenReview}
                    className="mt-6 h-[54px] w-full rounded-[16px] bg-[#1f1f1f] text-[16px] font-semibold text-white"
                  >
                    코스 완료하기
                  </button>
                </>
              )}
            </div>
          </div>
        ) : null}

        <BottomTabBar />
      </div>
    </div>
  );
}

export default MapPage;
