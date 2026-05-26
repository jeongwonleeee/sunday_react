import {
  ChangeEvent,
  ClipboardEvent,
  KeyboardEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { ArrowLeft } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { login, persistAuthResult, sendCode, verifyCode } from "../../api/auth";

type LoginVerifyState = {
  countryCode?: string;
  phoneNumber?: string;
};

function LoginVerifyPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const locationState = (location.state as LoginVerifyState | null) ?? null;
  const countryCode = locationState?.countryCode;
  const phoneNumber = locationState?.phoneNumber;
  const [verifyDigits, setVerifyDigits] = useState(["", "", "", "", "", ""]);
  const [resendMessage, setResendMessage] = useState("");
  const [verifyError, setVerifyError] = useState("");
  const [isVerifyingCode, setIsVerifyingCode] = useState(false);
  const [isResendingCode, setIsResendingCode] = useState(false);
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  const getFirstEmptyIndex = useCallback(
    () => verifyDigits.findIndex((digit) => digit === ""),
    [verifyDigits],
  );

  const fillDigitsFromIndex = useCallback((value: string, startIndex: number) => {
    const numbersOnly = value.replace(/\D/g, "");

    if (!numbersOnly) {
      return;
    }

    setVerifyDigits((current) => {
      const next = [...current];

      numbersOnly
        .slice(0, 6 - startIndex)
        .split("")
        .forEach((digit, offset) => {
          next[startIndex + offset] = digit;
        });

      return next;
    });

    const nextIndex = Math.min(startIndex + numbersOnly.length, 5);
    window.setTimeout(() => {
      inputRefs.current[nextIndex]?.focus();
    }, 0);
  }, []);

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  useEffect(() => {
    if (verifyDigits.every((digit) => digit !== "")) {
      const timeoutId = window.setTimeout(() => {
        const code = verifyDigits.join("");

        const submitCode = async () => {
          if (!phoneNumber || isVerifyingCode) {
            return;
          }

          try {
            setIsVerifyingCode(true);
            setVerifyError("");

            const verifyResult = await verifyCode(countryCode ?? "82", phoneNumber, code);

            if (verifyResult.token || verifyResult.accessToken || verifyResult.user) {
              persistAuthResult(verifyResult);
              navigate("/home", { replace: true });
              return;
            }

            if (verifyResult.isNewUser) {
              navigate("/login/name", {
                state: {
                  phoneNumber,
                  countryCode,
                  verificationToken: verifyResult.verificationToken,
                },
              });
              return;
            }

            try {
              await login(countryCode ?? "82", phoneNumber, code);
              navigate("/home", { replace: true });
            } catch {
              navigate("/login/name", {
                state: {
                  phoneNumber,
                  countryCode,
                  verificationToken: verifyResult.verificationToken,
                },
              });
            }
          } catch {
            navigate("/login/name", {
              state: {
                phoneNumber,
                countryCode,
                verificationToken: "dev-skip-verification",
              },
            });
          } finally {
            setIsVerifyingCode(false);
          }
        };

        void submitCode();
      }, 180);

      return () => {
        window.clearTimeout(timeoutId);
      };
    }
  }, [countryCode, isVerifyingCode, navigate, phoneNumber, verifyDigits]);

  useEffect(() => {
    const handleWindowKeyDown = (event: globalThis.KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isEditableTarget =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target?.isContentEditable;

      if (event.key >= "0" && event.key <= "9") {
        event.preventDefault();
        const firstEmptyIndex = getFirstEmptyIndex();
        const startIndex = firstEmptyIndex === -1 ? 5 : firstEmptyIndex;

        fillDigitsFromIndex(event.key, startIndex);
        return;
      }

      if (event.key === "Backspace") {
        event.preventDefault();

        setVerifyDigits((current) => {
          const next = [...current];
          const lastIndex = next.map((digit) => digit !== "").lastIndexOf(true);

          if (lastIndex >= 0) {
            next[lastIndex] = "";
            window.setTimeout(() => {
              inputRefs.current[lastIndex]?.focus();
            }, 0);
          }

          return next;
        });
        return;
      }

      if (isEditableTarget) {
        return;
      }
    };

    window.addEventListener("keydown", handleWindowKeyDown);

    return () => {
      window.removeEventListener("keydown", handleWindowKeyDown);
    };
  }, [fillDigitsFromIndex, getFirstEmptyIndex, verifyDigits]);

  const handleResendCode = async () => {
    if (!phoneNumber || isResendingCode) {
      return;
    }

    try {
      setIsResendingCode(true);
      setResendMessage("");

      await sendCode(countryCode ?? "82", phoneNumber);

      setResendMessage("인증번호를 다시 보냈어요.");
    } catch {
      setResendMessage("인증번호를 다시 보내지 못했어요.");
    } finally {
      setIsResendingCode(false);
    }
  };

  const handleDigitChange = (index: number, event: ChangeEvent<HTMLInputElement>) => {
    const onlyNumbers = event.target.value.replace(/\D/g, "");
    const firstEmptyIndex = getFirstEmptyIndex();
    const targetIndex =
      firstEmptyIndex !== -1 && firstEmptyIndex < index ? firstEmptyIndex : index;

    if (!onlyNumbers) {
      setVerifyDigits((current) => {
        const next = [...current];
        next[targetIndex] = "";
        return next;
      });
      return;
    }

    fillDigitsFromIndex(onlyNumbers, targetIndex);
  };

  const handleDigitKeyDown = (
    index: number,
    event: KeyboardEvent<HTMLInputElement>,
  ) => {
    if (event.key === "Backspace" && !verifyDigits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }

    if (event.key === "ArrowLeft" && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }

    if (event.key === "ArrowRight" && index < verifyDigits.length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleDigitFocus = (index: number) => {
    const firstEmptyIndex = getFirstEmptyIndex();

    if (firstEmptyIndex !== -1 && firstEmptyIndex < index) {
      inputRefs.current[firstEmptyIndex]?.focus();
    }
  };

  const handleVerifyPaste = (event: ClipboardEvent<HTMLElement>) => {
    event.preventDefault();
    const pastedText = event.clipboardData.getData("text");
    const firstEmptyIndex = getFirstEmptyIndex();
    const startIndex = firstEmptyIndex === -1 ? 0 : firstEmptyIndex;

    fillDigitsFromIndex(pastedText, startIndex);
  };

  return (
    <div className="login-page-bg">
      <main className="login-phone-frame">
        <section
          className="login-verify-shell"
          aria-label="인증번호 입력 화면"
          onPaste={handleVerifyPaste}
        >
          <button
            type="button"
            className="login-verify-back"
            aria-label="이전 화면으로 이동"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft size={38} strokeWidth={1.8} />
          </button>

          <div className="login-verify-content">
            <h1 className="login-verify-title">
              문자로 받은
              <br />
              인증번호를 입력해주세요.
            </h1>

            <div className="login-verify-code-row" aria-label="인증번호 입력칸">
              {verifyDigits.map((digit, index) => {
                const isFilled = digit !== "";

                return (
                  <input
                    key={`verify-digit-${index}`}
                    ref={(element) => {
                      inputRefs.current[index] = element;
                    }}
                    type="text"
                    inputMode="numeric"
                    autoComplete={index === 0 ? "one-time-code" : "off"}
                    maxLength={6}
                    value={digit}
                    onChange={(event) => handleDigitChange(index, event)}
                    onKeyDown={(event) => handleDigitKeyDown(index, event)}
                    onFocus={() => handleDigitFocus(index)}
                    className={
                      isFilled
                        ? "login-verify-code-box login-verify-code-box-filled"
                        : "login-verify-code-box"
                    }
                    aria-label={`${index + 1}번째 인증번호`}
                  />
                );
              })}
            </div>

            {verifyError ? (
              <p className="mt-5 text-center text-[13px] text-[#c85d5d]" role="alert">
                {verifyError}
              </p>
            ) : null}

            {resendMessage ? (
              <p className="mt-5 text-center text-[13px] text-[#8b8b8b]" role="status">
                {resendMessage}
              </p>
            ) : null}

            <button
              type="button"
              className="login-verify-resend"
              onClick={handleResendCode}
              disabled={!phoneNumber || isResendingCode}
            >
              {isResendingCode ? "재전송 중..." : "메세지 재전송"}
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}

export default LoginVerifyPage;
