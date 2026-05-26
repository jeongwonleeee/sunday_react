import { useState } from "react";
import { BatteryFull, ChevronLeft, Signal, Wifi } from "lucide-react";
import { useNavigate } from "react-router-dom";
import BottomTabBar from "../components/BottomTabBar";

const initialStamps = Array.from({ length: 16 }, (_, index) => index >= 14);

function StampPage() {
  const navigate = useNavigate();
  const [stamps, setStamps] = useState(initialStamps);

  const toggleStamp = (index: number) => {
    setStamps((current) =>
      current.map((isActive, currentIndex) =>
        currentIndex === index ? !isActive : isActive,
      ),
    );
  };

  return (
    <div className="page-bg">
      <div className="phone-frame relative overflow-hidden bg-[#f6f2e3] pb-[104px]">
        <div className="px-5 pt-[calc(env(safe-area-inset-top)+8px)]">
          <div className="flex items-center justify-between px-1 pt-1 pb-5">
            <span className="text-[17px] font-semibold text-black">9:41</span>
            <div className="flex items-center gap-1 text-black">
              <Signal size={15} strokeWidth={2.2} />
              <Wifi size={15} strokeWidth={2.2} />
              <BatteryFull size={18} strokeWidth={2.2} />
            </div>
          </div>

          <div className="mb-6 flex items-center">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="flex h-8 w-8 items-center justify-center text-black"
              aria-label="뒤로 가기"
            >
              <ChevronLeft size={26} strokeWidth={2.2} />
            </button>
          </div>

          <div className="px-2 pb-6">
            <p className="stamp-page-quote">
              Act as if what you do
              <br />
              makes a difference
            </p>

            <div className="mt-11 grid grid-cols-4 gap-x-4 gap-y-7">
              {stamps.map((isActive, index) => (
                <button
                  key={`stamp-${index}`}
                  type="button"
                  onClick={() => toggleStamp(index)}
                  aria-pressed={isActive}
                  aria-label={`${index + 1}번째 스탬프`}
                  className="flex justify-center bg-transparent p-0"
                >
                  <img
                    src={isActive ? "/images/stamp-active.svg" : "/images/stamp-idle.svg"}
                    alt=""
                    aria-hidden="true"
                    className="h-[69px] w-[70px] object-contain"
                  />
                </button>
              ))}
            </div>

            <button
              type="button"
              className="mt-10 h-[66px] w-full rounded-[16px] border border-[#4c4c4c] bg-transparent text-[19px] font-normal tracking-[-0.04em] text-black"
            >
              인증하고 스티커 받기
            </button>
          </div>
        </div>

        <BottomTabBar />
      </div>
    </div>
  );
}

export default StampPage;
