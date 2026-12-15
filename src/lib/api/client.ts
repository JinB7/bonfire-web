import axios, { type AxiosError, type AxiosRequestConfig } from "axios";
import { ApiError, type ApiResponse } from "@/lib/api/types";

export const api = axios.create({
  baseURL: `${process.env.NEXT_PUBLIC_API_URL}/api/v1`,
  timeout: 10_000,
  withCredentials: true,
});

// 실패한 요청을 ApiError(status, message)로 바꿔 던진다
api.interceptors.response.use(
  undefined,
  (error: AxiosError<ApiResponse<null>>) =>
    Promise.reject(
      new ApiError(
        error.response?.status ?? null,
        error.response?.data?.message ?? error.message,
      ),
    ),
);

export const apiRequest = async <T>(config: AxiosRequestConfig): Promise<T> => {
  const res = await api.request<ApiResponse<T>>(config);
  return res.data.data;
};
