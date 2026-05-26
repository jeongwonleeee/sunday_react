import { ChangeEvent, KeyboardEvent, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";

type LoginNameState = {
  countryCode?: string;
  phoneNumber?: string;
  verificationToken?: string;
};

function LoginNamePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const locationState = (location.state as LoginNameState | null) ?? null;
  const [name, setName] = useState("");

  const submitName = () => {
    const trimmedName = name.trim();

    if (!trimmedName) {
      return;
    }

    localStorage.setItem("sunday-user-name", trimmedName);
    navigate("/login/profile", {
      state: {
        name: trimmedName,
        countryCode: locationState?.countryCode,
        phoneNumber: locationState?.phoneNumber,
        verificationToken: locationState?.verificationToken,
      },
    });
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      submitName();
    }
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    setName(event.target.value);
  };

  return (
    <div className="login-page-bg">
      <main className="login-phone-frame">
        <section className="login-name-shell" aria-label="이름 입력 화면">
          <button
            type="button"
            className="login-name-back"
            aria-label="이전 화면으로 이동"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft size={38} strokeWidth={1.8} />
          </button>

          <div className="login-name-content">
            <h1 className="login-name-title">
              반갑습니다
              <br />
              어떻게 불러드릴까요?
            </h1>

            <label className="login-name-input-wrap">
              <span className="sr-only">이름 입력</span>
              <input
                type="text"
                className="login-name-input"
                placeholder="이름 입력"
                value={name}
                onChange={handleChange}
                onKeyDown={handleKeyDown}
                autoFocus
              />
            </label>
          </div>
        </section>
      </main>
    </div>
  );
}

export default LoginNamePage;
