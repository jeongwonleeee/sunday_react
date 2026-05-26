import { BrowserRouter, Routes, Route } from "react-router-dom";
import LoginStartPage from "../pages/login/LoginStartPage";
import LoginPhonePage from "../pages/login/LoginPhonePage";
import LoginVerifyPage from "../pages/login/LoginVerifyPage";
import LoginNamePage from "../pages/login/LoginNamePage";
import LoginProfilePage from "../pages/login/LoginProfilePage";
import LoginCompletePage from "../pages/login/LoginCompletePage";
import MainPage from "../pages/MainPage";
import DetailPage from "../pages/DetailPage";
import SearchPage from "../pages/SearchPage";
import CoursePage from "../pages/CoursePage";
import CourseAddPage from "../pages/CourseAddPage";
import MapPage from "../pages/MapPage";
import MyPage from "../pages/MyPage";
import StampPage from "../pages/StampPage";
import ReviewWritePage from "../pages/review/ReviewWritePage";
import CourseArrivedPage from "../pages/CourseArrivedPage";

function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LoginStartPage />} />
        <Route path="/login/phone" element={<LoginPhonePage />} />
        <Route path="/login/verify" element={<LoginVerifyPage />} />
        <Route path="/login/name" element={<LoginNamePage />} />
        <Route path="/login/profile" element={<LoginProfilePage />} />
        <Route path="/login/complete" element={<LoginCompletePage />} />
        <Route path="/home" element={<MainPage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/detail/:id" element={<DetailPage />} />
        <Route path="/course" element={<CoursePage />} />
        <Route path="/course/add" element={<CourseAddPage />} />
        <Route path="/map" element={<MapPage />} />
        <Route path="/course/arrived" element={<CourseArrivedPage />} />
        <Route path="/mypage" element={<MyPage />} />
        <Route path="/mypage/stamps" element={<StampPage />} />
        <Route path="/review/write" element={<ReviewWritePage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default AppRouter;
