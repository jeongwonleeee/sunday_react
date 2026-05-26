import type { ReactNode } from "react";
import { Home, Search, UserRound } from "lucide-react";
import { Link, useLocation } from "react-router-dom";

function BottomTabBar() {
  const { pathname } = useLocation();

  return (
    <nav className="absolute inset-x-0 bottom-0 border-t border-black/5 bg-[#edf1f5] px-8 py-3">
      <div className="flex items-center justify-between">
        <TabBarLink
          to="/home"
          isActive={pathname === "/home"}
          ariaLabel="홈"
          icon={<Home size={28} strokeWidth={1.7} />}
        />
        <TabBarLink
          to="/search"
          isActive={pathname.startsWith("/search")}
          ariaLabel="검색"
          icon={<Search size={28} strokeWidth={1.7} />}
        />
        <TabBarLink
          to="/mypage"
          isActive={pathname.startsWith("/mypage")}
          ariaLabel="마이페이지"
          icon={<UserRound size={28} strokeWidth={1.7} />}
        />
      </div>
    </nav>
  );
}

function TabBarLink({
  to,
  isActive,
  ariaLabel,
  icon,
}: {
  to: string;
  isActive: boolean;
  ariaLabel: string;
  icon: ReactNode;
}) {
  return (
    <Link
      to={to}
      aria-label={ariaLabel}
      className={isActive ? "text-black" : "text-[#2f2f2f]"}
    >
      {icon}
    </Link>
  );
}

export default BottomTabBar;
