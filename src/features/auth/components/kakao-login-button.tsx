"use client";

import Image from "next/image";
import { SocialButton } from "@/features/auth/components/social-button";

export function KakaoLoginButton() {
  const handleLogin = () => {
    window.location.href = `${process.env.NEXT_PUBLIC_API_URL}/api/auth/login/kakao`;
  };

  return (
    <SocialButton
      provider="kakao"
      logo={<Image src="/kakao-symbol.svg" alt="" width={20} height={20} />}
      onClick={handleLogin}
    />
  );
}
