export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

// 인터셉터가 실패한 요청을 이 모양으로 바꿔 던진다
export class ApiError extends Error {
  // 응답을 받지 못하면(네트워크 끊김, 시간 초과) null
  readonly status: number | null;

  constructor(status: number | null, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}
