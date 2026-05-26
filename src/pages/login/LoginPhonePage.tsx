import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { sendCode } from "../../api/auth";

const countryOptions = [
  { code: "KR", label: "KR", dialCode: "+82" },
  { code: "US", label: "US", dialCode: "+1" },
  { code: "JP", label: "JP", dialCode: "+81" },
];

function LoginPhonePage() {
  const navigate = useNavigate();
  const [isCountryOpen, setIsCountryOpen] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState(countryOptions[0]);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [isSendingCode, setIsSendingCode] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const isPhoneValid = phoneNumber.trim().length > 0 && !phoneError && !isSendingCode;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsCountryOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handlePhoneChange = (value: string) => {
    const hasNonNumeric = /[^0-9]/.test(value);
    const numericOnly = value.replace(/\D/g, "");

    setPhoneNumber(numericOnly);
    setPhoneError(hasNonNumeric ? "전화번호는 숫자만 입력할 수 있어요." : "");
  };

  const handleSubmit = async () => {
    if (!phoneNumber.trim()) {
      setPhoneError("전화번호를 입력해주세요.");
      return;
    }

    if (phoneError) {
      return;
    }

    const countryCode = selectedCountry.dialCode.replace("+", "");

    try {
      setIsSendingCode(true);
      setPhoneError("");

      await sendCode(countryCode, phoneNumber);
    } catch {
      // Allow the local demo flow to continue even when SMS delivery is unavailable.
    } finally {
      setIsSendingCode(false);
      navigate("/login/verify", {
        state: {
          countryCode,
          phoneNumber,
        },
      });
    }
  };

  return (
    <div className="login-page-bg">
      <main className="login-phone-frame">
        <section className="login-form-shell" aria-label="전화번호 입력 화면">
          <div className="login-form-content">
            <h1 className="login-form-title">전화번호를 알려주세요.</h1>

            <div className="login-phone-input-row">
              <div className="login-country-select" ref={dropdownRef}>
                <button
                  type="button"
                  className="login-country-code"
                  aria-label="국가 번호 선택"
                  aria-expanded={isCountryOpen}
                  onClick={() => setIsCountryOpen((open) => !open)}
                >
                  <span>{selectedCountry.dialCode}</span>
                  <ChevronDown
                    size={26}
                    strokeWidth={2.3}
                    className={isCountryOpen ? "login-country-chevron-open" : ""}
                  />
                </button>

                {isCountryOpen ? (
                  <div className="login-country-menu" role="listbox">
                    {countryOptions.map((option) => (
                      <button
                        key={option.code}
                        type="button"
                        className="login-country-option"
                        onClick={() => {
                          setSelectedCountry(option);
                          setIsCountryOpen(false);
                        }}
                      >
                        <span>{option.label}</span>
                        <span>{option.dialCode}</span>
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>

              <label className="login-phone-input-wrap">
                <span className="sr-only">전화번호 입력</span>
                <input
                  type="tel"
                  inputMode="numeric"
                  placeholder="전화번호 입력"
                  value={phoneNumber}
                  onChange={(event) => handlePhoneChange(event.target.value)}
                  onPaste={(event) => {
                    const pastedText = event.clipboardData.getData("text");
                    const hasNonNumeric = /[^0-9]/.test(pastedText);

                    if (hasNonNumeric) {
                      event.preventDefault();
                      handlePhoneChange(pastedText);
                    }
                  }}
                  aria-invalid={phoneError ? "true" : "false"}
                  className={
                    phoneError
                      ? "login-phone-input login-phone-input-error"
                      : "login-phone-input"
                  }
                />
              </label>
            </div>

            {phoneError ? (
              <p className="login-phone-error" role="alert">
                {phoneError}
              </p>
            ) : null}
          </div>

          <div className="login-form-footer">
            <p className="login-form-caption">
              인증을 요청하면 14세 이상이며, 일요일의 개인정보처리방침 및
              이용약관에 동의한 것으로 간주합니다.
            </p>

            <button
              type="button"
              className={
                isPhoneValid
                  ? "login-form-button"
                  : "login-form-button login-form-button-disabled"
              }
              onClick={handleSubmit}
              disabled={!isPhoneValid}
            >
              {isSendingCode ? "발송 중..." : "인증번호 받기"}
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}

export default LoginPhonePage;
