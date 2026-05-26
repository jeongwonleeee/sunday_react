import { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { getCurrentUserId } from "../../api/http";
import { createReview } from "../../api/reviews";
import BottomTabBar from "../../components/BottomTabBar";
import { clearActiveCourseSession, getActiveCourseSession, type CourseStop } from "../../data/courseFlow";

type ReviewWriteState = {
  courseId?: string;
  stops?: CourseStop[];
};

const moodOptions = [
  { id: 1, label: "담백한" },
  { id: 2, label: "감각적인" },
  { id: 3, label: "활기찬" },
];

const COFFEE_MOOD_ICON = "/images/recommend-icon-2.svg";

type ReviewDraft = {
  mood: number;
  sentence: string;
};

function ReviewWritePage() {
  const location = useLocation();
  const navigate = useNavigate();
  const state = (location.state as ReviewWriteState | null) ?? null;
  const courseId = state?.courseId;
  const stops = useMemo(() => {
    if (state?.stops?.length) return state.stops;
    return getActiveCourseSession().stops;
  }, [state?.stops]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [drafts, setDrafts] = useState<ReviewDraft[]>(
    stops.map(() => ({
      mood: 2,
      sentence: "",
    })),
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  const activeStop = stops[activeIndex];

  const updateDraft = (index: number, patch: Partial<ReviewDraft>) => {
    setDrafts((current) =>
      current.map((draft, draftIndex) =>
        draftIndex === index ? { ...draft, ...patch } : draft,
      ),
    );
  };

  const handleSubmit = async () => {
    if (isSubmitting) return;

    const draft = drafts[activeIndex];

    try {
      setIsSubmitting(true);
      const userId = Number(getCurrentUserId());

      if (!Number.isFinite(userId)) {
        throw new Error("로그인 정보가 없어요.");
      }

      await createReview({
        userId,
        placeId: Number(activeStop.id),
        courseId: courseId ? Number(courseId) : null,
        mood: moodOptions.find((option) => option.id === draft.mood)?.label ?? "담백한",
        comment: draft.sentence,
      });
    } catch {
      // 저장 실패 시에도 다음 카드 작성은 이어갈 수 있게 둡니다.
    } finally {
      setIsSubmitting(false);
    }

    if (activeIndex < stops.length - 1) {
      setActiveIndex((current) => current + 1);
      return;
    }

    clearActiveCourseSession();
    navigate("/mypage");
  };

  if (stops.length === 0 || !activeStop) {
    return (
      <div className="page-bg">
        <div className="phone-frame flex min-h-screen items-center justify-center bg-[#edf1f5] px-8 text-center">
          <div>
            <p className="text-[18px] font-semibold text-black">작성할 리뷰 카드가 없어요.</p>
            <button
              type="button"
              onClick={() => navigate("/course")}
              className="mt-5 rounded-[14px] border border-black px-5 py-3 text-[15px] font-medium text-black"
            >
              코스로 돌아가기
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-bg">
      <div className="phone-frame relative min-h-screen overflow-y-auto bg-[#edf1f5] px-0 pb-[132px]">
        <div className="w-full px-6 pb-6 pt-8">
          <div className="mb-7 text-center">
            <p className="text-[13px] font-medium text-[#9a947f]">코스 리뷰 카드</p>
            <h1 className="mt-2 text-[24px] font-semibold tracking-[-0.04em] text-[#222]">
              {activeIndex + 1} / {stops.length}
            </h1>
            <p className="mt-2 text-[13px] text-[#707070]">장소별 카드를 넘기며 한 장씩 기록해요.</p>
          </div>

          <div className="relative mx-auto h-[590px] w-full max-w-[338px]">
            {stops
              .map((stop, index) => ({ stop, index }))
              .filter(({ index }) => index >= activeIndex && index <= activeIndex + 2)
              .reverse()
              .map(({ stop, index }) => {
                const offset = index - activeIndex;
                const draft = drafts[index];
                const isActive = index === activeIndex;

                return (
                  <section
                    key={stop.id}
                    className="absolute inset-x-0 top-0 rounded-[34px] bg-white px-8 pb-7 pt-8 shadow-[0_12px_24px_rgba(0,0,0,0.18)] transition-transform duration-300"
                    style={{
                      transform: `translateY(${offset * 16}px) scale(${1 - offset * 0.035})`,
                      opacity: 1 - offset * 0.18,
                      zIndex: 30 - offset,
                    }}
                  >
                    <div className="mx-auto flex w-full max-w-[324px] flex-col items-center rounded-[999px] bg-[#fbf9eb] px-8 py-8">
                      <div className="h-[118px] w-[118px] overflow-hidden rounded-full shadow-[0_8px_16px_rgba(0,0,0,0.22)]">
                        <img
                          src={stop.image}
                          alt={stop.name}
                          className="h-full w-full object-cover"
                        />
                      </div>
                    </div>

                    <h2 className="mt-6 text-center text-[22px] font-medium tracking-[-0.04em] text-[#222]">
                      {stop.name}
                    </h2>

                    <div className="mt-7 flex items-center justify-center gap-4">
                      <span className="text-[15px] font-normal tracking-[-0.03em] text-[#2d2d2d]">
                        담백한
                      </span>

                      <div className="flex items-center">
                        {moodOptions.map((option, moodIndex) => {
                          const isFilled = draft.mood >= option.id;

                          return (
                            <div key={option.id} className="flex items-center">
                              <button
                                type="button"
                                onClick={() => updateDraft(index, { mood: option.id })}
                                aria-label={`${option.label} 선택`}
                                aria-pressed={draft.mood === option.id}
                                disabled={!isActive}
                                className={`relative flex h-[62px] w-[62px] items-center justify-center rounded-full transition ${
                                  draft.mood === option.id ? "scale-[1.04]" : ""
                                } ${!isActive ? "opacity-70" : ""}`}
                              >
                                {isFilled ? (
                                  <img
                                    src={COFFEE_MOOD_ICON}
                                    alt=""
                                    aria-hidden="true"
                                    className={`h-[62px] w-[62px] object-contain ${
                                      draft.mood === option.id ? "drop-shadow-[0_10px_16px_rgba(0,0,0,0.22)]" : "opacity-90"
                                    }`}
                                  />
                                ) : (
                                  <span className="h-[48px] w-[48px] rounded-full border border-[#8c8c8c] bg-white/75" aria-hidden="true" />
                                )}
                              </button>
                              {moodIndex < moodOptions.length - 1 ? <span className="h-px w-[28px] bg-[#666]" /> : null}
                            </div>
                          );
                        })}
                      </div>

                      <span className="text-[15px] font-normal tracking-[-0.03em] text-[#2d2d2d]">
                        활기찬
                      </span>
                    </div>

                    <div className="mt-8">
                      <p className="text-[15px] tracking-[-0.03em] text-[#2c2c2c]">이 장소를 한 문장으로 표현한다면?</p>
                      <div className="mt-5 h-px w-full bg-[#686868]" />

                      <textarea
                        value={draft.sentence}
                        onChange={(event) => updateDraft(index, { sentence: event.target.value })}
                        disabled={!isActive}
                        className="mt-5 h-[72px] w-full resize-none border border-[#777] bg-white px-4 py-3 text-[15px] text-[#222] outline-none disabled:bg-[#f4f4f4]"
                      />

                      <button
                        type="button"
                        onClick={handleSubmit}
                        disabled={isSubmitting}
                        className="mt-5 h-[52px] w-full rounded-[14px] border border-[#3b3b3b] bg-transparent text-[17px] font-normal tracking-[-0.04em] text-[#222]"
                      >
                        {isSubmitting
                          ? "저장 중..."
                          : isActive && activeIndex === stops.length - 1
                            ? "일요일 저장하기"
                            : "다음 카드로"}
                      </button>
                    </div>
                  </section>
                );
              })}
          </div>
        </div>

        <BottomTabBar />
      </div>
    </div>
  );
}

export default ReviewWritePage;
