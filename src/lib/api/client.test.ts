import axios, {
  AxiosError,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from "axios";
import { afterEach, describe, expect, it, vi } from "vitest";
import { api, apiRequest } from "@/lib/api/client";
import { ApiError, type ApiResponse } from "@/lib/api/types";

// baseURL을 모듈을 불러올 때 만들어도 같은 값이 되도록 import보다 먼저 정한다
const { API_URL } = vi.hoisted(() => {
  const API_URL = "https://api.bonfire.test";
  vi.stubEnv("NEXT_PUBLIC_API_URL", API_URL);
  return { API_URL };
});

const REFRESH_URL = `${API_URL}/api/auth/refresh`;
const API_ERROR_MESSAGE = "원래 요청의 오류";
const REFRESH_ERROR_MESSAGE = "재발급 요청의 오류";

const originalApiAdapter = api.defaults.adapter;
const originalAxiosAdapter = axios.defaults.adapter;

// 가짜 서버가 받은 요청을 순서대로 남긴다
let requests: InternalAxiosRequestConfig[] = [];

// 실제 axios처럼 상태 코드가 400 이상이면 AxiosError로 던진다
function respond(
  config: InternalAxiosRequestConfig,
  status: number,
  body: ApiResponse<unknown>,
): AxiosResponse {
  const response = { data: body, status, statusText: "", headers: {}, config };
  if (status >= 400) {
    throw new AxiosError(
      `Request failed with status code ${status}`,
      undefined,
      config,
      null,
      response,
    );
  }
  return response;
}

// 동시에 보낸 요청들의 응답이 겹치도록 조금 늦게 돌려준다
const delay = () => new Promise((resolve) => setTimeout(resolve, 10));

interface ServerOptions {
  // 일반 요청이 토큰과 상관없이 돌려줄 상태 코드
  apiStatus?: number;
  refreshStatus?: number;
}

// 액세스 토큰이 만료된 상태로 시작한다. 재발급이 성공하면 토큰이 유효해진다.
// 일반 요청이 성공하면 요청한 url을 data로 돌려준다
function mockServer({ apiStatus, refreshStatus = 200 }: ServerOptions = {}) {
  let accessTokenValid = false;
  requests = [];

  api.defaults.adapter = async (config) => {
    requests.push(config);
    await delay();
    const status = apiStatus ?? (accessTokenValid ? 200 : 401);
    if (status !== 200) {
      return respond(config, status, {
        success: false,
        data: null,
        message: API_ERROR_MESSAGE,
      });
    }
    return respond(config, 200, { success: true, data: config.url });
  };

  // 재발급은 api가 아닌 기본 axios로 보낸다
  axios.defaults.adapter = async (config) => {
    requests.push(config);
    await delay();
    if (refreshStatus !== 200) {
      return respond(config, refreshStatus, {
        success: false,
        data: null,
        message: REFRESH_ERROR_MESSAGE,
      });
    }
    accessTokenValid = true;
    return respond(config, 200, { success: true, data: null });
  };

  return {
    expireAccessToken: () => {
      accessTokenValid = false;
    },
  };
}

function requestUrls() {
  return requests.map((config) => config.url);
}

function refreshRequests() {
  return requests.filter((config) => config.url === REFRESH_URL);
}

afterEach(() => {
  api.defaults.adapter = originalApiAdapter;
  axios.defaults.adapter = originalAxiosAdapter;
});

describe("토큰 재발급", () => {
  it("401을 받으면 토큰을 재발급하고 원래 요청을 다시 보내 응답을 돌려준다", async () => {
    mockServer();

    await expect(apiRequest({ url: "/members/me" })).resolves.toBe(
      "/members/me",
    );
    expect(requestUrls()).toEqual(["/members/me", REFRESH_URL, "/members/me"]);
  });

  it("재발급은 POST {API 주소}/api/auth/refresh로 쿠키를 포함해 보낸다", async () => {
    mockServer();

    await apiRequest({ url: "/members/me" });

    expect(refreshRequests()).toHaveLength(1);
    const [config] = refreshRequests();
    expect(config.method).toBe("post");
    expect(config.withCredentials).toBe(true);
  });

  it("동시에 여러 요청이 401을 받아도 재발급은 한 번만 보내고, 모든 요청을 다시 보내 성공한다", async () => {
    mockServer();

    const results = await Promise.all(
      ["/a", "/b", "/c"].map((url) => apiRequest({ url })),
    );

    expect(results).toEqual(["/a", "/b", "/c"]);
    expect(refreshRequests()).toHaveLength(1);
  });

  it("재발급이 실패하면 재발급을 다시 보내지 않고, 원래 요청의 401을 ApiError로 던진다", async () => {
    mockServer({ refreshStatus: 401 });

    const error = await apiRequest({ url: "/members/me" }).catch(
      (e: unknown) => e,
    );

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 401, message: API_ERROR_MESSAGE });
    expect(requestUrls()).toEqual(["/members/me", REFRESH_URL]);
  });

  it("다시 보낸 요청도 401을 받으면 재발급을 반복하지 않고 ApiError로 던진다", async () => {
    mockServer({ apiStatus: 401 });

    const error = await apiRequest({ url: "/members/me" }).catch(
      (e: unknown) => e,
    );

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 401 });
    expect(requestUrls()).toEqual(["/members/me", REFRESH_URL, "/members/me"]);
  });

  it("재발급이 끝난 뒤 토큰이 또 만료되면 다시 재발급한다", async () => {
    const server = mockServer();

    await apiRequest({ url: "/a" });
    server.expireAccessToken();

    await expect(apiRequest({ url: "/b" })).resolves.toBe("/b");
    expect(refreshRequests()).toHaveLength(2);
  });

  it("401이 아닌 실패는 재발급하지 않고 ApiError로 던진다", async () => {
    mockServer({ apiStatus: 500 });

    const error = await apiRequest({ url: "/members/me" }).catch(
      (e: unknown) => e,
    );

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 500 });
    expect(requestUrls()).toEqual(["/members/me"]);
  });
});
