/** GET /members/me 응답 */
export interface Member {
  id: number;
  // 카카오 이메일 제공에 동의하지 않으면 null
  email: string | null;
}
