import { apiRequest } from "@/lib/api/client";
import type { Member } from "@/features/member/types/member";

export const getMe = () => apiRequest<Member>({ url: "/members/me" });
