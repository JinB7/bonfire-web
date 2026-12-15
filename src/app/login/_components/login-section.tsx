import { Suspense } from "react";
import { LoginFailedAlert } from "@/app/login/_components/login-failed-alert";
import { KakaoLoginButton } from "@/features/auth/components/kakao-login-button";

export function LoginSection() {
  return (
    <section
      aria-labelledby="login-title"
      className="flex w-full max-w-100 flex-col gap-6 rounded-lg border bg-surface p-8"
    >
      <h1 id="login-title" className="text-title-md text-fg">
        로그인
      </h1>
      <div className="flex flex-col gap-2">
        <KakaoLoginButton />
        {/* 주소값은 브라우저에서 읽으므로 이 부분만 감싸고, 나머지는 미리 만들어 둔다 */}
        <Suspense fallback={null}>
          <LoginFailedAlert />
        </Suspense>
      </div>
    </section>
  );
}
