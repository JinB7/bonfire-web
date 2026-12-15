"use client";

import { SocialButton } from "@/features/auth/components/social-button";

export function KakaoLoginButton() {
  const handleLogin = () => {
    window.location.href = `${process.env.NEXT_PUBLIC_API_URL}/api/auth/login/kakao`;
  };

  return <SocialButton provider="kakao" onClick={handleLogin} />;
}
