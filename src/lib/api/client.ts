import axios, {
  type AxiosError,
  type AxiosRequestConfig,
  type InternalAxiosRequestConfig,
} from "axios";
import { ApiError, type ApiResponse } from "@/lib/api/types";

export const api = axios.create({
  baseURL: `${process.env.NEXT_PUBLIC_API_URL}/api/v1`,
  timeout: 10_000,
  withCredentials: true,
});

// 진행 중인 재발급 요청. 동시에 401을 받은 요청들이 이것 하나를 같이 기다려서 재발급은 한 번만 나간다
let refreshPromise: Promise<unknown> | null = null;

const refreshToken = () => {
  // 진행 중인 재발급이 없을 때만 새로 보낸다. 있으면 그것을 그대로 돌려준다
  if (refreshPromise === null) {
    refreshPromise = axios
      // api가 아닌 기본 axios로 보낸다. api로 보내면 재발급의 401도 인터셉터를 타서 무한 반복된다
      .post(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/refresh`, null, {
        timeout: 10_000,
        withCredentials: true,
      })
      // 끝나면 비워서, 다음에 또 만료되면 새로 재발급하게 한다
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
};

// _retry: 이미 한 번 재시도한 요청이라는 표시
type RetryableRequestConfig = InternalAxiosRequestConfig & { _retry?: boolean };

const toApiError = (error: AxiosError<ApiResponse<null>>) =>
  new ApiError(
    error.response?.status ?? null,
    error.response?.data?.message ?? error.message,
  );

// 401이면 토큰을 재발급하고 원래 요청을 한 번 더 보낸다. 그 밖의 실패는 ApiError로 던진다
api.interceptors.response.use(
  undefined,
  async (error: AxiosError<ApiResponse<null>>) => {
    const config = error.config as RetryableRequestConfig | undefined;

    // 재시도한 요청이 또 401이면 재발급하지 않는다
    if (error.response?.status === 401 && config && !config._retry) {
      config._retry = true;

      try {
        await refreshToken();
      } catch {
        // 재발급도 실패하면 로그인이 풀린 것. 원래 받은 401을 던진다
        return Promise.reject(toApiError(error));
      }

      // 새 토큰은 쿠키로 받았으니 같은 설정으로 다시 보내면 된다
      return api.request(config);
    }

    return Promise.reject(toApiError(error));
  },
);

export const apiRequest = async <T>(config: AxiosRequestConfig): Promise<T> => {
  const res = await api.request<ApiResponse<T>>(config);
  return res.data.data;
};
