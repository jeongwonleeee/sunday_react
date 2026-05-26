import { useEffect, useState, type ReactNode } from "react";
import { BatteryFull, ChevronLeft, ChevronRight, Menu, MessageSquareMore, Megaphone, Signal, Wifi, X } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { clearAuthToken, getCurrentUserId } from "../api/http";
import { getMyPageRecords, getMyPageSummary } from "../api/mypage";
import type { MyPageRecord, MyPageSummary } from "../api/types";
import BottomTabBar from "../components/BottomTabBar";

type MyPagePeriod = "weekly" | "monthly" | "total";

const periodOptions: Array<{ label: string; value: MyPagePeriod }> = [
  { label: "주간", value: "weekly" },
  { label: "월간", value: "monthly" },
  { label: "누적", value: "total" },
];

const moodColors = ["#ffb62e", "#885344", "#95ad2f", "#8b8472"];

function MyPage() {
  const [summary, setSummary] = useState<MyPageSummary | null>(null);
  const [records, setRecords] = useState<MyPageRecord[]>([]);
  const [selectedPeriod, setSelectedPeriod] = useState<MyPagePeriod>("monthly");
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();
  const userName =
    summary?.nickname?.trim() ||
    localStorage.getItem("sunday-user-name")?.trim() ||
    "사용자";
  const weeklyCards = [
    { icon: <CloudSketchIcon />, value: `${summary?.visitCount ?? 0}일`, label: "요즘의 일요일" },
    { icon: <SunSketchIcon />, value: `${summary?.stampCount ?? 0}개`, label: "스탬프", to: "/mypage/stamps" },
    { icon: <CupSketchIcon />, value: summary?.representMood ?? "-", label: "요즘의 나" },
  ];
  const emotionBars = Object.entries(summary?.moodRatio ?? {}).map(([label, value], index) => ({
    label,
    value,
    color: moodColors[index % moodColors.length],
  }));

  useEffect(() => {
    const userId = getCurrentUserId();

    if (!userId) return;

    const loadMyPage = async () => {
      try {
        const [summaryResponse, recordsResponse] = await Promise.all([
          getMyPageSummary(userId, selectedPeriod),
          getMyPageRecords(userId, selectedPeriod),
        ]);

        setSummary(summaryResponse);
        setRecords(recordsResponse.records ?? []);
      } catch {
        setSummary(null);
        setRecords([]);
      }
    };

    void loadMyPage();
  }, [selectedPeriod]);

  const handleLogout = () => {
    localStorage.removeItem("sunday-user-name");
    clearAuthToken();
    setIsMenuOpen(false);
    navigate("/");
  };

  return (
    <div className="page-bg">
      <div className="phone-frame relative overflow-hidden bg-[#edf1f5] pb-[104px]">
        <div className="px-5 pt-[calc(env(safe-area-inset-top)+8px)]">
          <div className="flex items-center justify-between px-1 pt-1 pb-5">
            <span className="text-[17px] font-semibold text-black">9:41</span>
            <div className="flex items-center gap-1 text-black">
              <Signal size={15} strokeWidth={2.2} />
              <Wifi size={15} strokeWidth={2.2} />
              <BatteryFull size={18} strokeWidth={2.2} />
            </div>
          </div>

          <div className="mb-7 flex items-center justify-end">
            <button type="button" aria-label="메뉴" className="text-black" onClick={() => setIsMenuOpen(true)}>
              <Menu size={24} strokeWidth={2.2} />
            </button>
          </div>

          <section className="mb-9">
            <h1 className="text-[24px] font-semibold tracking-[-0.03em] text-black">{userName}</h1>
            <p className="mt-3 text-[13px] font-medium text-[#b0b0b0]">오늘은, 어떤 일요일을 보내고 있나요?</p>
          </section>

          <section className="mb-8">
            <div className="inline-flex rounded-full bg-[#eae3cf] p-[3px]">
              {periodOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setSelectedPeriod(option.value)}
                  className={`rounded-full px-4 py-2 text-[14px] font-medium text-black ${
                    selectedPeriod === option.value
                      ? "bg-white shadow-[0_1px_2px_rgba(0,0,0,0.08)]"
                      : ""
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </section>

          <section className="mb-8">
            <SectionHeader title="나의 일요일 기록" subtitle="2026.03" />
            <div className="mt-5 grid grid-cols-3 gap-3">
              {weeklyCards.map((card) => (
                <CardWrapper key={card.label} to={card.to} className="rounded-[20px] bg-[#ebe5d2] px-3 py-4 text-center">
                  <div className="mb-3 flex justify-center">{card.icon}</div>
                  <p className="text-[14px] font-semibold text-black">{card.value}</p>
                  <p className="mt-2 text-[10px] font-medium text-[#4b453d]">{card.label}</p>
                </CardWrapper>
              ))}
            </div>
          </section>

          <section className="pb-8">
            <SectionHeader title="나의 일요일 감정 리포트" subtitle="2026.03" />
            <div className="mt-6 text-center">
              <p className="text-[16px] font-semibold text-black">감성 분석가</p>
              <p className="mt-2 text-[12px] leading-[1.6] text-[#979797]">
                {summary?.representMood
                  ? `${summary.representMood} 무드를 중심으로 일요일이 기록됐어요.`
                  : "아직 충분한 감정 기록이 없어요."}
              </p>
            </div>

            <div className="mt-8 flex items-end justify-between gap-3">
              {(emotionBars.length ? emotionBars : [{ label: "-", value: 0, color: "#8b8472" }]).map((bar) => (
                <div key={bar.label} className="flex flex-1 flex-col items-center">
                  <div className="relative flex h-[246px] w-full max-w-[68px] items-end overflow-hidden rounded-t-[32px] bg-[#f3f0ea]">
                    <div
                      className="flex w-full items-end justify-center rounded-t-[28px] pb-6"
                      style={{
                        height: `${bar.value + 18}%`,
                        backgroundColor: bar.color,
                      }}
                    >
                      <span className="text-[13px] font-semibold text-white">{bar.value}%</span>
                    </div>
                  </div>
                  <p className="mt-3 text-[11px] font-medium text-[#777]">{bar.label}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="pb-8">
            <SectionHeader title="나의 방문 기록" subtitle="최근 기록" />

            {records.length ? (
              <div className="mt-5 space-y-4">
                {records.map((record) => (
                  <article key={`${record.placeId}-${record.arrivedAt ?? record.placeName}`} className="flex items-center gap-3">
                    <img
                      src={record.imageUrl ?? "/images/place1.png"}
                      alt={record.placeName}
                      className="h-[52px] w-[52px] rounded-[8px] object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[15px] font-semibold text-black">{record.placeName}</p>
                      <p className="mt-1 text-[12px] text-[#777]">
                        {[record.mood, record.comment].filter(Boolean).join(" · ")}
                      </p>
                      {record.arrivedAt ? (
                        <p className="mt-1 text-[10px] text-[#9a9a9a]">{formatRecordDate(record.arrivedAt)}</p>
                      ) : null}
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <p className="mt-5 text-center text-[13px] text-[#8b8b8b]">아직 방문 기록이 없어요.</p>
            )}
          </section>
        </div>

        {isMenuOpen ? <MyPageMenuSheet onClose={() => setIsMenuOpen(false)} onLogout={handleLogout} /> : null}

        <BottomTabBar />
      </div>
    </div>
  );
}

function CardWrapper({ to, className, children }: { to?: string; className: string; children: ReactNode }) {
  if (to) {
    return (
      <Link to={to} className={`${className} block text-inherit no-underline`}>
        {children}
      </Link>
    );
  }

  return <div className={className}>{children}</div>;
}

function SectionHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <>
      <div className="flex items-center justify-between">
        <button type="button" aria-label="이전" className="text-black">
          <ChevronLeft size={22} strokeWidth={2.1} />
        </button>
        <h2 className="text-[16px] font-semibold text-black">{title}</h2>
        <button type="button" aria-label="다음" className="text-black">
          <ChevronRight size={22} strokeWidth={2.1} />
        </button>
      </div>
      <p className="mt-1 text-center text-[12px] font-medium text-[#6d6d6d]">{subtitle}</p>
    </>
  );
}

function formatRecordDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
}

function CloudSketchIcon() {
  return <img src="/images/mypage-cloud.svg" alt="" aria-hidden="true" className="h-[42px] w-[54px] object-contain" />;
}

function SunSketchIcon() {
  return <img src="/images/mypage-stamp.svg" alt="" aria-hidden="true" className="h-[42px] w-[42px] object-contain" />;
}

function CupSketchIcon() {
  return <img src="/images/mypage-coffee.svg" alt="" aria-hidden="true" className="h-[42px] w-[46px] object-contain" />;
}

function MyPageMenuSheet({ onClose, onLogout }: { onClose: () => void; onLogout: () => void }) {
  return (
    <>
      <button
        type="button"
        aria-label="메뉴 닫기"
        className="absolute inset-0 z-20 bg-black/10"
        onClick={onClose}
      />

      <section className="absolute inset-x-0 bottom-0 z-30 rounded-t-[30px] bg-white px-5 pb-[calc(env(safe-area-inset-bottom)+34px)] pt-4 shadow-[0_-10px_30px_rgba(0,0,0,0.08)]">
        <div className="mb-7 flex items-center justify-center">
          <span className="h-[5px] w-[76px] rounded-full bg-[#8f8b84]" />
        </div>

        <div className="mb-10 flex justify-end">
          <button type="button" aria-label="닫기" className="text-[#1b1b1b]" onClick={onClose}>
            <X size={20} strokeWidth={2.2} />
          </button>
        </div>

        <nav className="space-y-8">
          <button type="button" className="flex w-full items-center gap-4 text-left text-[#171717]">
            <MessageSquareMore size={28} strokeWidth={2.1} />
            <span className="text-[17px] font-semibold tracking-[-0.03em]">기능 제안하기</span>
          </button>

          <button type="button" className="flex w-full items-center gap-4 text-left text-[#171717]">
            <Megaphone size={28} strokeWidth={2.1} />
            <span className="text-[17px] font-semibold tracking-[-0.03em]">오류 제보하기</span>
          </button>
        </nav>

        <div className="mt-14 space-y-10">
          <button type="button" className="block text-[15px] font-medium tracking-[-0.03em] text-black" onClick={onLogout}>
            로그아웃
          </button>
          <button type="button" className="block text-[15px] font-medium tracking-[-0.03em] text-black">
            탈퇴하기
          </button>
        </div>
      </section>
    </>
  );
}

export default MyPage;
