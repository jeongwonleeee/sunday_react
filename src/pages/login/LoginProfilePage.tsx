import { ChangeEvent, useEffect, useRef, useState } from "react";
import { ArrowLeft, Plus } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { signup } from "../../api/auth";

type LoginProfileState = {
  name?: string;
  countryCode?: string;
  phoneNumber?: string;
  verificationToken?: string;
};

function LoginProfilePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const locationState = (location.state as LoginProfileState | null) ?? null;
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [signupError, setSignupError] = useState("");
  const [isSigningUp, setIsSigningUp] = useState(false);

  const name =
    typeof locationState?.name === "string" && locationState.name.trim()
      ? locationState.name.trim()
      : "이름";

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handlePhotoChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    const nextPreviewUrl = URL.createObjectURL(file);
    setPreviewUrl(nextPreviewUrl);
  };

  const completeSignup = async () => {
    if (!locationState?.countryCode || !locationState.phoneNumber) {
      setSignupError("전화번호 인증 정보가 없어요. 다시 인증해주세요.");
      return;
    }

    try {
      setIsSigningUp(true);
      setSignupError("");

      await signup({
        countryCode: locationState.countryCode,
        phoneNumber: locationState.phoneNumber,
        nickname: name,
        profileImageUrl: null,
      });

      localStorage.setItem("sunday-user-name", name);
      navigate("/login/complete", { state: { name } });
    } catch {
      setSignupError("가입을 완료하지 못했어요. 잠시 후 다시 시도해주세요.");
    } finally {
      setIsSigningUp(false);
    }
  };

  return (
    <div className="login-page-bg">
      <main className="login-phone-frame">
        <section className="login-profile-shell" aria-label="프로필 사진 입력 화면">
          <button
            type="button"
            className="login-profile-back"
            aria-label="이전 화면으로 이동"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft size={38} strokeWidth={1.8} />
          </button>

          <div className="login-profile-content">
            <h1 className="login-profile-title">
              마지막으로,
              <br />
              프로필 사진만 올리면 끝이에요.
            </h1>

            <button
              type="button"
              className="login-profile-photo-button"
              aria-label="프로필 사진 선택"
              onClick={() => fileInputRef.current?.click()}
            >
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt="선택한 프로필 사진"
                  className="login-profile-photo-preview"
                />
              ) : (
                <Plus size={48} strokeWidth={1.8} />
              )}
            </button>

            <p className="login-profile-name">{name}</p>

            {previewUrl ? (
              <p className="login-profile-caption">
                프로필은 언제든 변경할 수 있어요.
              </p>
            ) : null}

            {signupError ? (
              <p className="login-profile-caption" role="alert">
                {signupError}
              </p>
            ) : null}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={handlePhotoChange}
            />

            <button
              type="button"
              className="login-profile-complete-button"
              onClick={completeSignup}
              disabled={isSigningUp}
            >
              {isSigningUp ? "가입 중..." : "가입 완료"}
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}

export default LoginProfilePage;
