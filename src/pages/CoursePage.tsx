import { useEffect, useState } from "react";
import {
  BatteryFull,
  ChevronLeft,
  ChevronRight,
  Signal,
  Wifi,
} from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { getCourse } from "../api/courses";
import BottomTabBar from "../components/BottomTabBar";
import {
  getActiveCourseSession,
  getCurrentCourseId,
  getSelectedCourseStops,
  saveActiveCourseSession,
  saveCurrentCourseId,
  saveSelectedCourseStops,
  type CourseStop,
} from "../data/courseFlow";

const days = [
  ["", "", "", "1", "2", "3", "4"],
  ["5", "6", "7", "8", "9", "10", "11"],
  ["12", "13", "14", "15", "16", "17", "18"],
  ["19", "20", "21", "22", "23", "24", "25"],
  ["26", "27", "28", "29", "30", "31", ""],
];

type CourseLocationState = {
  courseId?: string;
  placeName?: string;
};

function CoursePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const locationState = (location.state as CourseLocationState | null) ?? null;
  const courseId = locationState?.courseId ?? getCurrentCourseId();
  const placeName =
    locationState?.placeName?.trim() ||
    localStorage.getItem("sunday-current-place-name")?.trim() ||
    "추천 코스";
  const [selectedStops, setSelectedStops] = useState<CourseStop[]>(() =>
    getSelectedCourseStops(placeName),
  );
  const activeSession = getActiveCourseSession(placeName);

  useEffect(() => {
    const loadCourse = async () => {
      if (!courseId) return;

      try {
        const course = await getCourse(courseId);
        const stops = course.places.map((place) => ({
          id: place.id,
          name: place.name,
          image: place.image ?? "/images/place1.png",
        }));

        saveCurrentCourseId(courseId);
        saveSelectedCourseStops(stops);
        setSelectedStops(stops);
      } catch {
        setSelectedStops(getSelectedCourseStops(placeName));
      }
    };

    void loadCourse();
  }, [courseId, placeName]);

  const handleStartCourse = () => {
    localStorage.setItem("sunday-current-place-name", placeName);
    saveActiveCourseSession({
      courseId,
      stops: selectedStops,
      arrivedStopIds: [],
    });
    navigate("/map", { state: { courseId, placeName, stops: selectedStops } });
  };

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

          <div className="relative mb-8 flex items-center justify-center">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="absolute left-0 flex h-8 w-8 items-center justify-center text-black"
              aria-label="뒤로 가기"
            >
              <ChevronLeft size={22} strokeWidth={2.2} />
            </button>
            <h1 className="text-[18px] font-semibold text-black">추천 코스</h1>
          </div>

          <section className="mb-8 flex items-start gap-6">
            <div className="flex h-[96px] w-[96px] shrink-0 items-center justify-center">
              <img
                src="/images/detail-feeling-3.svg"
                alt=""
                className="h-[84px] w-[84px] object-contain"
              />
            </div>
            <div className="pt-3">
              <p className="mb-2 text-[26px] font-medium leading-none text-black">맑음</p>
              <p className="text-[12px] leading-[1.6] text-[#444]">
                차분한 공기와 동선이 어우러지는
              </p>
              <p className="text-[12px] leading-[1.6] text-[#444]">
                {placeName} 중심 추천 일요일 코스예요.
              </p>
            </div>
          </section>

          <section className="mb-6">
            <div className="flex items-start justify-between px-1">
              {selectedStops.map((stop, index) => (
                <div key={stop.id} className="flex items-center">
                  <div className="flex flex-col items-center">
                    <StopStampBadge
                      number={index + 1}
                      isStamped={activeSession.arrivedStopIds.includes(stop.id)}
                    />
                    <p className="mt-3 max-w-[62px] text-center text-[9px] text-[#555]">{stop.name}</p>
                  </div>
                  {index < selectedStops.length - 1 ? (
                    <ChevronRight
                      size={26}
                      strokeWidth={1.6}
                      className="mx-3 mt-3 text-[#444]"
                    />
                  ) : null}
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={handleStartCourse}
              disabled={selectedStops.length === 0}
              className="mt-5 h-[48px] w-full rounded-[11px] border border-[#555] bg-transparent text-[16px] font-medium text-black"
            >
              코스 시작하기
            </button>
          </section>

          <section className="mb-7">
            <div className="mb-5 flex items-center justify-between">
              <button
                type="button"
                className="flex h-8 w-8 items-center justify-center text-black"
                aria-label="이전 달"
              >
                <ChevronLeft size={22} strokeWidth={2} />
              </button>
              <p className="text-[16px] font-semibold text-black">2026년 1월</p>
              <button
                type="button"
                className="flex h-8 w-8 items-center justify-center text-black"
                aria-label="다음 달"
              >
                <ChevronRight size={22} strokeWidth={2} />
              </button>
            </div>

            <div className="rounded-[2px] bg-white px-4 py-4 shadow-[0_0_0_1px_rgba(0,0,0,0.04)]">
              <div className="mb-4 flex items-center justify-between">
                <button
                  type="button"
                  className="flex h-7 w-7 items-center justify-center text-black"
                  aria-label="이전 달"
                >
                  <ChevronLeft size={18} />
                </button>
                <div className="flex items-center gap-2">
                  <select className="h-[30px] rounded-[8px] border border-[#d4d4d4] bg-white px-3 text-[12px] text-[#444] outline-none">
                    <option>Sep</option>
                  </select>
                  <select className="h-[30px] rounded-[8px] border border-[#d4d4d4] bg-white px-3 text-[12px] text-[#444] outline-none">
                    <option>2025</option>
                  </select>
                </div>
                <button
                  type="button"
                  className="flex h-7 w-7 items-center justify-center text-black"
                  aria-label="다음 달"
                >
                  <ChevronRight size={18} />
                </button>
              </div>

              <div className="grid grid-cols-7 gap-y-3 text-center">
                {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((label) => (
                  <span key={label} className="text-[11px] text-[#9a9a9a]">
                    {label}
                  </span>
                ))}
                {days.flat().map((day, index) => {
                  const isDark = day === "9" || day === "13";
                  const isSoft = day === "10" || day === "11" || day === "12";

                  return (
                    <div
                      key={`${day}-${index}`}
                      className={`mx-auto flex h-[34px] w-[34px] items-center justify-center rounded-[9px] text-[13px] ${
                        day === ""
                          ? "text-transparent"
                          : isDark
                            ? "bg-[#343434] text-white"
                            : isSoft
                              ? "bg-[#f3f3f3] text-[#b2b2b2]"
                              : "text-[#333]"
                      }`}
                    >
                      {day || "."}
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        </div>

        <section className="bg-[#e6ebf1] px-4 pt-4 pb-9">
          <h2 className="mb-6 text-center text-[16px] font-medium text-black">코스 상세보기</h2>

          <div className="grid grid-cols-2 gap-4">
            {selectedStops.map((stop) => (
              <CourseDetailCard key={stop.id} id={stop.id} name={stop.name} />
            ))}
            <AddCourseCard />
          </div>
        </section>

        <BottomTabBar />
      </div>
    </div>
  );
}

function CourseDetailCard({ id, name }: { id: string; name: string }) {
  return (
    <Link
      to={`/detail/${id}`}
      className="block rounded-[12px] bg-white px-4 py-4 text-inherit no-underline shadow-[0_1px_0_rgba(0,0,0,0.02)]"
    >
      <p className="text-[16px] font-medium text-black">{name}</p>
    </Link>
  );
}

function AddCourseCard() {
  return (
    <Link
      to="/course/add"
      className="flex min-h-[154px] items-center justify-center rounded-[12px] bg-white text-black no-underline shadow-[0_1px_0_rgba(0,0,0,0.02)]"
      aria-label="코스 추가"
    >
      <div className="flex h-[34px] w-[34px] items-center justify-center rounded-[4px] border-2 border-black">
        <span className="text-[34px] leading-none">+</span>
      </div>
    </Link>
  );
}

function StopStampBadge({
  number,
  isStamped,
}: {
  number: number;
  isStamped: boolean;
}) {
  return (
    <div className="relative flex h-[62px] w-[62px] items-center justify-center">
      {isStamped ? (
        <>
          <span
            className="pointer-events-none absolute left-1/2 top-1/2 h-[49px] w-[49px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-95"
            style={{
              background:
                "repeating-linear-gradient(-24deg, rgba(247,214,82,0.96) 0 3px, rgba(247,214,82,0.78) 3px 6px, rgba(239,171,61,0.88) 6px 9px)",
              clipPath: "circle(50% at 50% 50%)",
            }}
          />
          <span
            className="pointer-events-none absolute left-1/2 top-1/2 h-[47px] w-[47px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-88"
            style={{
              background:
                "repeating-linear-gradient(16deg, rgba(255,233,132,0.58) 0 2px, rgba(255,233,132,0.12) 2px 5px)",
              clipPath: "circle(50% at 50% 50%)",
            }}
          />
          <span className="pointer-events-none absolute left-1/2 top-1/2 h-[50px] w-[50px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#f0d35a]/35" />
        </>
      ) : null}
      <img
        src="/images/course-stamp.svg"
        alt=""
        className="relative z-10 h-[57px] w-[57px] object-contain"
      />
      <span
        className={`pointer-events-none absolute left-1/2 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2 text-[22px] font-semibold leading-none ${
          isStamped ? "text-[#8f3e1f]" : "text-[#2a2a2a]"
        }`}
      >
        {number}
      </span>
    </div>
  );
}

export default CoursePage;
