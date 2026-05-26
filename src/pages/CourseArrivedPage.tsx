import { BatteryFull, Signal, Wifi } from "lucide-react";
import { useLocation } from "react-router-dom";
import BottomTabBar from "../components/BottomTabBar";

type CourseArrivedState = {
  placeName?: string;
  userName?: string;
};

function Laurels({ side }: { side: "left" | "right" }) {
  const isLeft = side === "left";

  return (
    <div
      className={`relative h-[112px] w-[54px] ${isLeft ? "" : "scale-x-[-1]"}`}
      aria-hidden="true"
    >
      <span className="absolute left-[22px] top-[14px] h-[34px] w-[12px] rotate-[16deg] rounded-full bg-[#ffbe18]" />
      <span className="absolute left-[11px] top-[30px] h-[30px] w-[12px] rotate-[-20deg] rounded-full bg-[#ffbe18]" />
      <span className="absolute left-[8px] top-[54px] h-[30px] w-[12px] rotate-[-36deg] rounded-full bg-[#ffbe18]" />
      <span className="absolute left-[20px] top-[48px] h-[30px] w-[12px] rotate-[10deg] rounded-full bg-[#ffbe18]" />
      <span className="absolute left-[26px] top-[70px] h-[40px] w-[8px] rotate-[-26deg] rounded-full bg-[#ffbe18]" />
    </div>
  );
}

function CourseArrivedPage() {
  const location = useLocation();
  const state = (location.state as CourseArrivedState | null) ?? null;
  const params = new URLSearchParams(location.search);
  const placeName =
    state?.placeName?.trim() ||
    params.get("placeName")?.trim() ||
    localStorage.getItem("sunday-current-place-name")?.trim() ||
    "방문한 장소";
  const userName =
    state?.userName?.trim() ||
    params.get("userName")?.trim() ||
    localStorage.getItem("sunday-user-name")?.trim() ||
    "사용자";

  return (
    <div className="page-bg">
      <div className="phone-frame relative min-h-screen overflow-hidden bg-[#edf1f5] pb-[104px]">
        <div className="px-5 pt-[calc(env(safe-area-inset-top)+8px)]">
          <div className="flex items-center justify-between px-1 pt-1 pb-5">
            <span className="text-[17px] font-semibold text-black">9:41</span>
            <div className="flex items-center gap-1 text-black">
              <Signal size={15} strokeWidth={2.2} />
              <Wifi size={15} strokeWidth={2.2} />
              <BatteryFull size={18} strokeWidth={2.2} />
            </div>
          </div>

          <div className="flex flex-col items-center px-4 pt-[110px] text-center">
            <div className="w-full max-w-[370px] rounded-[44px] bg-[#f3efdf] px-6 pb-10 pt-7">
              <img
                src="/images/thumb1.png"
                alt={placeName}
                className="mx-auto h-[208px] w-[248px] object-contain"
              />
              <p className="mt-2 text-[23px] font-bold tracking-[-0.05em] text-black">
                {placeName}
              </p>
            </div>

            <div className="mt-[42px] flex w-full items-center justify-center gap-7">
              <Laurels side="left" />
              <div className="shrink-0">
                <p className="text-[28px] font-bold leading-none tracking-[-0.05em] text-black">
                  {userName}님의
                </p>
                <p className="mt-2 text-[27px] font-bold leading-[1.2] tracking-[-0.05em] text-black">
                  <span className="text-[#edae0f]">{placeName}</span> 방문 완료!
                </p>
              </div>
              <Laurels side="right" />
            </div>
          </div>
        </div>

        <BottomTabBar />
      </div>
    </div>
  );
}

export default CourseArrivedPage;
