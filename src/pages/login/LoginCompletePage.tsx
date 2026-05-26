import { useEffect } from "react";
import { ArrowLeft } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";

function LoginCompletePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const name =
    typeof location.state?.name === "string" && location.state.name.trim()
      ? location.state.name.trim()
      : "회원";

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      navigate("/home", { replace: true });
    }, 1500);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [navigate]);

  return (
    <div className="login-page-bg">
      <main className="login-phone-frame">
        <section className="login-complete-shell" aria-label="가입 완료 화면">
          <button
            type="button"
            className="login-complete-back"
            aria-label="이전 화면으로 이동"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft size={38} strokeWidth={1.8} />
          </button>

          <div className="login-complete-content">
            <div className="login-complete-illustration-card" aria-hidden="true">
              <img
                src="/images/login-complete-art.svg"
                alt=""
                className="login-complete-illustration"
              />
            </div>

            <p className="login-complete-message">
              <span>반가워요, </span>
              <span className="login-complete-name">{name}</span>
              <span>님!</span>
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}

export default LoginCompletePage;
