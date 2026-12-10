import { CircleAlert } from "lucide-react";
import { KakaoLoginButton } from "@/features/auth/components/kakao-login-button";

export interface LoginSectionProps {
  /** 카카오에서 취소했거나 로그인에 실패하고 돌아온 상태. 버튼 아래 고정 문구를 보여준다 */
  failed?: boolean;
}

export function LoginSection({ failed = false }: LoginSectionProps) {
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
        {failed && (
          <p
            role="alert"
            className="flex items-center gap-1 text-caption text-danger"
          >
            <CircleAlert className="size-icon-sm shrink-0" strokeWidth={1.75} />
            로그인에 실패했어요. 다시 시도해 주세요
          </p>
        )}
      </div>
    </section>
  );
}
