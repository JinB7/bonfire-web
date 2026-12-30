import { act, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { AxiosRequestConfig } from "axios";
import * as navigation from "next/navigation";
import { useRouter } from "next/navigation";
import { afterEach, describe, expect, it, vi } from "vitest";
import { HeaderAccount } from "@/app/_components/header-account";
import { Toaster } from "@/components/ui/toast";
import { apiRequest } from "@/lib/api/client";
import { ApiError } from "@/lib/api/types";
import { renderWithQuery } from "@/test/test-utils";

// 로그아웃 주소를 모듈을 불러올 때 만들어도 같은 값이 되도록 import보다 먼저 정한다
const { API_URL } = vi.hoisted(() => {
  const API_URL = "https://api.bonfire.test";
  vi.stubEnv("NEXT_PUBLIC_API_URL", API_URL);
  return { API_URL };
});

vi.mock("@/lib/api/client", () => ({ apiRequest: vi.fn() }));

const mockedApiRequest = vi.mocked(apiRequest);

const MEMBER = { id: 1, email: "user@example.com" };

// 클라이언트(src/lib/api/client.ts)의 baseURL
const DEFAULT_BASE_URL = `${API_URL}/api/v1`;
const LOGOUT_URL = `${API_URL}/api/auth/logout`;
const LOGOUT_FAILED = "로그아웃하지 못했어요. 다시 시도해 주세요.";

// /members/me 응답만 테스트마다 정한다. 값을 돌려주면 로그인, 던지면 실패
function mockMe(handleMe: () => unknown) {
  mockedApiRequest.mockImplementation((async (config: AxiosRequestConfig) => {
    if (config.url === "/members/me") return handleMe();
    throw new Error(`모킹하지 않은 요청이에요: ${config.url}`);
  }) as typeof apiRequest);
}

// 로그인 여부를 서버에 물어봤는지 확인한다
async function waitForMeRequest() {
  await waitFor(() =>
    expect(mockedApiRequest).toHaveBeenCalledWith(
      expect.objectContaining({ url: "/members/me" }),
    ),
  );
}

// "보이지 않음"을 확인하기 전에 남은 렌더·이펙트를 흘려보낸다
async function settle() {
  await act(() => new Promise((resolve) => setTimeout(resolve, 50)));
}

function queryLoginLink() {
  return screen.queryByRole("link", { name: "로그인" });
}

function queryAvatar() {
  return screen.queryByRole("img", { name: "내 계정" });
}

// axios처럼 baseURL과 url을 합친 실제 요청 주소. url이 절대 주소면 baseURL은 무시된다
function requestUrl({
  baseURL = DEFAULT_BASE_URL,
  url = "",
}: AxiosRequestConfig) {
  if (/^https?:\/\//.test(url)) return url;
  return `${baseURL.replace(/\/+$/, "")}/${url.replace(/^\/+/, "")}`;
}

function isLogoutRequest(config: AxiosRequestConfig) {
  return requestUrl(config) === LOGOUT_URL;
}

function logoutRequests() {
  return mockedApiRequest.mock.calls
    .map(([config]) => config)
    .filter(isLogoutRequest);
}

// 로그인한 상태에서 시작한다. 로그아웃 응답은 테스트마다 정한다(던지면 실패).
// 로그아웃이 성공하면 서버 쿠키가 지워진 것처럼 /members/me가 401을 돌려준다
function mockLoggedInServer(handleLogout: () => unknown = () => null) {
  let loggedIn = true;
  mockedApiRequest.mockImplementation((async (config: AxiosRequestConfig) => {
    if (isLogoutRequest(config)) {
      const result = await handleLogout();
      loggedIn = false;
      return result;
    }
    if (config.url === "/members/me") {
      if (loggedIn) return MEMBER;
      throw new ApiError(401, "로그인이 필요합니다.");
    }
    throw new Error(`모킹하지 않은 요청이에요: ${config.url}`);
  }) as typeof apiRequest);
}

// 헤더처럼 루트 layout의 Toaster와 함께 그린다
function renderHeaderAccount() {
  renderWithQuery(
    <>
      <HeaderAccount />
      <Toaster />
    </>,
  );
}

async function clickLogout() {
  const user = userEvent.setup();
  await user.click(await screen.findByRole("button", { name: "계정 메뉴" }));
  await user.click(await screen.findByRole("menuitem", { name: "로그아웃" }));
}

// 헤더는 모든 라우트에 있다. 기본 모킹은 메인("/")이라 다른 화면은 테스트에서 정한다
function visit(pathname: string) {
  vi.spyOn(navigation, "usePathname").mockReturnValue(pathname);
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("헤더 계정 영역", () => {
  it("로그인 상태면 '로그인' 링크 대신 '내 계정' 아바타를 보여준다", async () => {
    mockMe(() => MEMBER);
    renderWithQuery(<HeaderAccount />);

    expect(await screen.findByRole("img", { name: "내 계정" })).toBeTruthy();
    expect(queryLoginLink()).toBeNull();
    expect(mockedApiRequest).toHaveBeenCalledWith(
      expect.objectContaining({ url: "/members/me" }),
    );
  });

  it("비로그인(401)이면 응답 뒤 '로그인' 링크를 보여주고 아바타는 보이지 않는다", async () => {
    mockMe(() => {
      throw new ApiError(401, "로그인이 필요합니다.");
    });
    renderWithQuery(<HeaderAccount />);

    await waitForMeRequest();

    const loginLink = await screen.findByRole("link", { name: "로그인" });
    expect(loginLink.getAttribute("href")).toBe("/login");
    expect(queryAvatar()).toBeNull();
  });

  it("응답을 기다리는 동안에는 '로그인' 링크도 아바타도 보이지 않는다", async () => {
    mockMe(() => new Promise(() => {}));
    renderWithQuery(<HeaderAccount />);

    await waitForMeRequest();
    await settle();

    expect(queryLoginLink()).toBeNull();
    expect(queryAvatar()).toBeNull();
  });

  it.each([
    ["404 회원 없음", new ApiError(404, "존재하지 않는 회원입니다.")],
    ["네트워크 오류", new ApiError(null, "Network Error")],
  ])(
    "%s 실패면 응답 뒤 '로그인' 링크를 보여주고 아바타는 보이지 않는다",
    async (_, error) => {
      mockMe(() => {
        throw error;
      });
      renderWithQuery(<HeaderAccount />);

      await waitForMeRequest();

      const loginLink = await screen.findByRole("link", { name: "로그인" });
      expect(loginLink.getAttribute("href")).toBe("/login");
      expect(queryAvatar()).toBeNull();
    },
  );
});

describe("헤더 계정 메뉴 로그아웃", () => {
  it("'로그아웃'을 누르면 POST {API 주소}/api/auth/logout 요청을 쿠키 포함으로 보낸다", async () => {
    mockLoggedInServer();
    renderHeaderAccount();

    await clickLogout();

    await waitFor(() => expect(logoutRequests()).toHaveLength(1));
    const [config] = logoutRequests();
    expect(config.method?.toUpperCase()).toBe("POST");
    // 쿠키는 클라이언트 기본값(withCredentials: true)으로 보낸다. 요청에서 끄면 안 된다
    expect(config.withCredentials).not.toBe(false);
  });

  it.each([
    ["목록 상세", "/lists/1"],
    ["메인", "/"],
  ])(
    "%s 화면에서 로그아웃이 성공하면 기록을 남기지 않고 메인('/')으로 이동하고, 아바타 자리가 '로그인' 링크로 바뀐다",
    async (_, pathname) => {
      visit(pathname);
      mockLoggedInServer();
      renderHeaderAccount();

      await clickLogout();

      const router = useRouter();
      // 뒤로 가기로 로그아웃 전 화면에 돌아오지 않도록 push가 아닌 replace로 간다
      await waitFor(() =>
        expect(router.replace).toHaveBeenCalledExactlyOnceWith("/"),
      );
      expect(router.push).not.toHaveBeenCalled();
      expect(router.back).not.toHaveBeenCalled();

      const loginLink = await screen.findByRole("link", { name: "로그인" });
      expect(loginLink.getAttribute("href")).toBe("/login");
      expect(queryAvatar()).toBeNull();
      expect(screen.queryAllByText(LOGOUT_FAILED)).toHaveLength(0);
    },
  );

  it.each([
    ["네트워크 오류", new ApiError(null, "Network Error")],
    ["서버 오류(500)", new ApiError(500, "Internal Server Error")],
  ])(
    "%s로 로그아웃이 실패하면 아바타를 그대로 두고 실패 토스트를 띄우며, 화면을 이동하지 않는다",
    async (_, error) => {
      visit("/lists/1");
      mockLoggedInServer(() => {
        throw error;
      });
      renderHeaderAccount();

      await clickLogout();

      // 문구는 보이는 토스트와 스크린 리더용 알림에 한 번씩 그려진다
      expect(await screen.findAllByText(LOGOUT_FAILED)).not.toHaveLength(0);
      await settle();
      expect(queryAvatar()).toBeTruthy();
      expect(queryLoginLink()).toBeNull();

      const router = useRouter();
      expect(router.replace).not.toHaveBeenCalled();
      expect(router.push).not.toHaveBeenCalled();
      expect(router.back).not.toHaveBeenCalled();
    },
  );
});

describe("헤더 계정 메뉴 마이페이지", () => {
  it("'마이페이지'가 '/me'로 가는 링크다", async () => {
    mockLoggedInServer();
    renderHeaderAccount();

    await userEvent.click(
      await screen.findByRole("button", { name: "계정 메뉴" }),
    );

    const myPageLink = await screen.findByRole("menuitem", {
      name: "마이페이지",
    });
    expect(myPageLink.getAttribute("href")).toBe("/me");
  });
});
