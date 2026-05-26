import { useNavigate } from "react-router-dom";

function LoginStartPage() {
  const navigate = useNavigate();

  return (
    <div className="login-page-bg">
      <main className="login-phone-frame">
        <section className="login-start-shell" aria-label="로그인 시작 화면">
          <div className="login-start-brand">
            <div className="login-start-logo" aria-hidden="true">
              <span className="login-start-logo-left" />
              <span className="login-start-logo-right" />
            </div>

            <div className="login-start-copy">
              <h1>오늘은, 일요일처럼</h1>
              <p>가볍게 떠나는 하루</p>
            </div>
          </div>

          <button
            type="button"
            className="login-start-button"
            onClick={() => navigate("/login/phone")}
          >
            시작하기
          </button>
        </section>
      </main>
    </div>
  );
}

export default LoginStartPage;
