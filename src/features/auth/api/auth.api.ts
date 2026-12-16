import { apiRequest } from "@/lib/api/client";

// 로그아웃은 /api/v1 밖(카카오 로그인과 같은 서버 주소 바로 아래)이라 절대 주소로 보낸다
export const logout = () =>
  apiRequest<void>({
    url: `${process.env.NEXT_PUBLIC_API_URL}/api/auth/logout`,
    method: "POST",
  });
