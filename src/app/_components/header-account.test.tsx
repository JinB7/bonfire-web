import { act, screen, waitFor } from "@testing-library/react";
import type { AxiosRequestConfig } from "axios";
import { describe, expect, it, vi } from "vitest";
import { HeaderAccount } from "@/app/_components/header-account";
import { apiRequest } from "@/lib/api/client";
import { ApiError } from "@/lib/api/types";
import { renderWithQuery } from "@/test/test-utils";

vi.mock("@/lib/api/client", () => ({ apiRequest: vi.fn() }));

const mockedApiRequest = vi.mocked(apiRequest);

const MEMBER = { id: 1, email: "user@example.com" };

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
