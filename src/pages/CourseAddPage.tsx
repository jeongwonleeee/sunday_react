import { useEffect, useState } from "react";
import { BatteryFull, Check, ChevronLeft, MapPin, Signal, Wifi } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { addPlaceToCourse } from "../api/courses";
import { getPlaces } from "../api/places";
import type { Course } from "../api/types";
import BottomTabBar from "../components/BottomTabBar";
import {
  getCurrentCourseId,
  getSelectedCourseStops,
  saveSelectedCourseStops,
  type CourseStop,
} from "../data/courseFlow";
import { mockPlaces, USE_API_DATA } from "../data/mockPlaces";

type RecommendItem = {
  id: string;
  category: string;
  title: string;
  rating: string;
  image: string;
  info: string;
};

function CourseAddPage() {
  const navigate = useNavigate();
  const [items, setItems] = useState<RecommendItem[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isAddingCourse, setIsAddingCourse] = useState(false);
  const courseId = getCurrentCourseId();

  const hasItems = items.length > 0;
  const hasSelectedItems = selectedIds.length > 0;
  const isAllSelected = hasItems && selectedIds.length === items.length;

  useEffect(() => {
    const loadPlaces = async () => {
      if (!USE_API_DATA) {
        setItems(toRecommendItems(mockPlaces));
        return;
      }

      try {
        const places = await getPlaces();
        setItems(
          places.map((place) => ({
            id: String(place.id),
            category: (place.tags ?? [])[0] ?? "추천 장소",
            title: place.name,
            rating: "",
            image: place.image ?? "/images/place1.png",
            info: "상세 정보 확인",
          })),
        );
      } catch {
        setItems([]);
      }
    };

    void loadPlaces();
  }, []);

  const toggleSelectedItem = (id: string) => {
    setSelectedIds((current) =>
      current.includes(id) ? current.filter((value) => value !== id) : [...current, id],
    );
  };

  const handleSelectAll = () => {
    setSelectedIds(isAllSelected ? [] : items.map((item) => item.id));
  };

  const handleDeleteSelected = () => {
    if (!hasSelectedItems) return;

    setItems((current) => current.filter((item) => !selectedIds.includes(item.id)));
    setSelectedIds([]);
  };

  const handleAddCourse = async () => {
    if (isAddingCourse) return;

    const selectedStops: CourseStop[] = items
      .filter((item) => selectedIds.includes(item.id))
      .map((item) => ({
        id: item.id,
        name: item.title,
        image: item.image,
      }));

    if (selectedStops.length === 0) return;

    try {
      setIsAddingCourse(true);
      const currentStops = getSelectedCourseStops();
      let updatedCourse: Course | null = null;

      if (USE_API_DATA && courseId && !courseId.startsWith("local-") && !courseId.startsWith("mock-")) {
        for (const [index, stop] of selectedStops.entries()) {
          updatedCourse = await addPlaceToCourse(courseId, stop.id, currentStops.length + index + 1);
        }
      }

      saveSelectedCourseStops(
        updatedCourse?.places.length
          ? updatedCourse.places.map((place) => ({
              id: place.id,
              name: place.name,
              image: place.image ?? "/images/place1.png",
            }))
          : mergeUniqueStops([...currentStops, ...selectedStops]),
      );
      navigate("/course", { state: { courseId } });
    } catch {
      const currentStops = getSelectedCourseStops();

      saveSelectedCourseStops(mergeUniqueStops([...currentStops, ...selectedStops]));
      navigate("/course", { state: { courseId } });
    } finally {
      setIsAddingCourse(false);
    }
  };

  return (
    <div className="page-bg">
      <div className="phone-frame relative bg-[#edf1f5] px-0 pb-[128px]">
        <div className="px-6 pt-[calc(env(safe-area-inset-top)+8px)] pb-[28px]">
          <div className="flex items-center justify-between px-1 pt-1 pb-5">
            <span className="text-[17px] font-semibold text-black">9:41</span>
            <div className="flex items-center gap-1 text-black">
              <Signal size={15} strokeWidth={2.2} />
              <Wifi size={15} strokeWidth={2.2} />
              <BatteryFull size={18} strokeWidth={2.2} />
            </div>
          </div>

          <div className="relative mb-9 flex items-center justify-center">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="absolute left-0 flex h-8 w-8 items-center justify-center text-black"
              aria-label="뒤로 가기"
            >
              <ChevronLeft size={24} strokeWidth={2.2} />
            </button>
            <h1 className="text-[18px] font-semibold tracking-[-0.02em] text-black">
              지금 떠나기 좋은 코스
            </h1>
          </div>

          <div className="mb-7 flex items-center justify-between">
            <button
              type="button"
              onClick={handleDeleteSelected}
              disabled={!hasSelectedItems}
              className={`text-[15px] font-medium ${
                hasSelectedItems ? "text-[#7d6a55]" : "text-[#c3c0bb]"
              }`}
            >
              삭제하기
            </button>
            <button
              type="button"
              onClick={handleSelectAll}
              disabled={!hasItems}
              className={`text-[15px] font-semibold ${
                hasItems ? "text-black" : "text-[#c3c0bb]"
              }`}
            >
              {isAllSelected ? "전체 해제" : "전체 선택"}
            </button>
          </div>

          {hasItems ? (
            <div className="space-y-7">
              {items.map((item) => (
                <CourseRecommendItem
                  key={item.id}
                  {...item}
                  isSelected={selectedIds.includes(item.id)}
                  onToggle={() => toggleSelectedItem(item.id)}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-[20px] bg-white/60 px-5 py-10 text-center text-[15px] text-[#7d8694]">
              표시할 코스가 없어요.
            </div>
          )}

          <button
            type="button"
            onClick={handleAddCourse}
            disabled={!hasSelectedItems || isAddingCourse}
            className={`mt-8 h-[62px] w-full rounded-[16px] border text-[18px] font-semibold ${
              hasSelectedItems
                ? "border-black bg-transparent text-black"
                : "border-[#c9c9c9] bg-transparent text-[#b5b5b5]"
            }`}
          >
            {isAddingCourse ? "추가 중..." : "코스 추가하기"}
          </button>
        </div>

        <BottomTabBar />
      </div>
    </div>
  );
}

type CourseRecommendItemProps = RecommendItem & {
  isSelected: boolean;
  onToggle: () => void;
};

function CourseRecommendItem({
  category,
  title,
  rating,
  image,
  info,
  isSelected,
  onToggle,
}: CourseRecommendItemProps) {
  return (
    <div className="flex items-center gap-3">
      <div className="relative h-[115px] w-[118px] shrink-0 overflow-hidden rounded-[20px] bg-[#d4dbe5]">
        <img src={image} alt={title} className="h-full w-full object-cover" />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/72 to-transparent px-3 pb-2 pt-7">
          <div className="flex items-center gap-1 text-[11px] font-medium text-white">
            <MapPin size={11} strokeWidth={2.1} />
            <span>{info}</span>
          </div>
        </div>
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-[15px] font-medium leading-[1.12] text-[#8d5728]">{category}</p>

        <h2 className="mt-2 text-[20px] font-semibold leading-[1.08] tracking-[-0.04em] text-black">
          {title}
        </h2>

        <p className="mt-2.5 text-[15px] font-medium text-[#8bc19a]">평점 {rating}</p>
      </div>

      <button
        type="button"
        onClick={onToggle}
        aria-label={isSelected ? "선택 해제" : "선택"}
        aria-pressed={isSelected}
        className={`flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full text-white transition-colors ${
          isSelected ? "bg-[#bfc7b3]" : "bg-[#d9d9d9]"
        }`}
      >
        <Check size={18} strokeWidth={3} />
      </button>
    </div>
  );
}

function toRecommendItems(
  places: Array<{
    id: string | number;
    name: string;
    tags?: string[];
    image?: string;
    imageUrl?: string;
  }>,
): RecommendItem[] {
  return places.map((place) => ({
    id: String(place.id),
    category: (place.tags ?? [])[0] ?? "추천 장소",
    title: place.name,
    rating: "",
    image: place.image ?? place.imageUrl ?? "/images/place1.png",
    info: "상세 정보 확인",
  }));
}

function mergeUniqueStops(stops: CourseStop[]) {
  const seenIds = new Set<string>();

  return stops.filter((stop) => {
    if (seenIds.has(stop.id)) {
      return false;
    }

    seenIds.add(stop.id);
    return true;
  });
}

export default CourseAddPage;
