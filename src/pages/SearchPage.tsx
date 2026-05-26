import {
  BatteryFull,
  ChevronLeft,
  ChevronRight,
  Search,
  Signal,
  Wifi,
  X,
} from "lucide-react";
import { KeyboardEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import BottomTabBar from "../components/BottomTabBar";

const filterOptions = ["# 키워드", "사용자", "장소이름"];
const RECENT_SEARCHES_KEY = "sunday-recent-searches";
const keywordSuggestions = [
  "#조용한카페",
  "#한적한공간",
  "#사람적은곳",
  "#소음없는곳",
  "#잔잔한분위기",
];

function getStoredRecentSearches() {
  const storedSearches = window.localStorage.getItem(RECENT_SEARCHES_KEY);

  if (!storedSearches) {
    return [];
  }

  try {
    const parsedSearches = JSON.parse(storedSearches) as unknown;
    return Array.isArray(parsedSearches)
      ? parsedSearches.filter((item): item is string => typeof item === "string")
      : [];
  } catch {
    return [];
  }
}

function SearchPage() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState<string | null>(null);
  const [recentSearches, setRecentSearches] = useState<string[]>(getStoredRecentSearches);

  const saveRecentSearches = (nextSearches: string[]) => {
    setRecentSearches(nextSearches);
    window.localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(nextSearches));
  };

  const handleSearchSubmit = () => {
    const trimmedQuery = query.trim();

    if (!trimmedQuery) {
      return;
    }

    const nextSearches = [
      trimmedQuery,
      ...recentSearches.filter((item) => item !== trimmedQuery),
    ].slice(0, 8);

    saveRecentSearches(nextSearches);
  };

  const handleInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      handleSearchSubmit();
    }
  };

  const removeRecentSearch = (value: string) => {
    saveRecentSearches(recentSearches.filter((item) => item !== value));
  };

  const showKeywordSuggestions = selectedFilter === "# 키워드";

  return (
    <div className="page-bg">
      <div className="phone-frame relative overflow-hidden bg-[#edf1f5] px-0 pb-[104px]">
        <div className="px-6 pt-[calc(env(safe-area-inset-top)+8px)]">
          <div className="flex items-center justify-between px-1 pt-1 pb-6">
            <span className="text-[17px] font-semibold text-black">9:41</span>
            <div className="flex items-center gap-1 text-black">
              <Signal size={15} strokeWidth={2.2} />
              <Wifi size={15} strokeWidth={2.2} />
              <BatteryFull size={18} strokeWidth={2.2} />
            </div>
          </div>

          <div className="flex items-center gap-3 border-b border-black/45 pb-2">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="flex h-8 w-8 items-center justify-center text-black"
              aria-label="뒤로 가기"
            >
              <ChevronLeft size={32} strokeWidth={2.1} />
            </button>

            <div className="flex flex-1 items-center justify-between gap-2">
              <input
                type="text"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={handleInputKeyDown}
                placeholder="검색어를 입력하세요"
                className="w-full border-0 bg-transparent px-0 text-[18px] font-medium tracking-[-0.04em] text-black outline-none placeholder:text-[#8b8b8b]"
              />
              {query ? (
                <button
                  type="button"
                  className="flex h-8 w-8 shrink-0 items-center justify-center text-black"
                  aria-label="검색어 지우기"
                  onClick={() => setQuery("")}
                >
                  <X size={26} strokeWidth={2.1} />
                </button>
              ) : null}
            </div>
          </div>

          <div className="mt-11 flex gap-2.5">
            {filterOptions.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setSelectedFilter(option)}
                className={`min-w-[104px] shrink-0 whitespace-nowrap rounded-full px-6 py-4 text-center text-[16px] tracking-[-0.04em] shadow-[0_1px_0_rgba(0,0,0,0.02)] ${
                  selectedFilter === option
                    ? "bg-[#2a2a2a] font-semibold text-white"
                    : "bg-white font-medium text-black"
                }`}
              >
                {option}
              </button>
            ))}
          </div>
        </div>

        <div className="px-6 pt-10">
          {showKeywordSuggestions ? (
            <div className="space-y-6">
              {keywordSuggestions.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setQuery(item)}
                  className="block bg-transparent p-0 text-left text-[17px] font-medium tracking-[-0.04em] text-black"
                >
                  {item}
                </button>
              ))}
            </div>
          ) : (
            <>
              <div className="mb-6 pt-1 text-[14px] tracking-[-0.03em] text-[#8b8b8b]">
                검색어를 입력하고 엔터를 누르면 최근 검색어가 저장돼요.
              </div>

              <div className="mb-4 flex items-center justify-between">
                <p className="text-[15px] font-semibold tracking-[-0.04em] text-black">최근 검색어</p>
                {recentSearches.length ? (
                  <button
                    type="button"
                    onClick={() => saveRecentSearches([])}
                    className="text-[13px] tracking-[-0.03em] text-[#6f6f6f]"
                  >
                    전체 삭제
                  </button>
                ) : null}
              </div>

              {recentSearches.length ? (
                <div className="space-y-4">
                  {recentSearches.map((item) => (
                    <div key={item} className="flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => setQuery(item)}
                        className="flex min-w-0 items-center gap-3 bg-transparent p-0 text-left"
                      >
                        <Search size={22} strokeWidth={2} className="text-black" />
                        <span className="truncate text-[17px] tracking-[-0.04em] text-black">{item}</span>
                      </button>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setQuery(item);
                            saveRecentSearches([
                              item,
                              ...recentSearches.filter((search) => search !== item),
                            ]);
                          }}
                          className="flex h-8 w-8 items-center justify-center text-black"
                          aria-label="최근 검색어 다시 검색"
                        >
                          <ChevronRight size={24} strokeWidth={2} />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeRecentSearch(item)}
                          className="flex h-8 w-8 items-center justify-center text-[#6f6f6f]"
                          aria-label="최근 검색어 삭제"
                        >
                          <X size={18} strokeWidth={2.2} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-[14px] tracking-[-0.03em] text-[#8b8b8b]">아직 검색한 기록이 없어요.</p>
              )}
            </>
          )}
        </div>

        <BottomTabBar />
      </div>
    </div>
  );
}

export default SearchPage;
