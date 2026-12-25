import { act, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { AxiosRequestConfig } from "axios";
import { useRouter } from "next/navigation";
import { describe, expect, it, vi } from "vitest";
import { EditList } from "@/app/lists/[id]/edit/_components/edit-list";
import { Toaster } from "@/components/ui/toast";
import { apiRequest } from "@/lib/api/client";
import { ApiError } from "@/lib/api/types";
import { renderWithQuery } from "@/test/test-utils";

vi.mock("@/lib/api/client", () => ({ apiRequest: vi.fn() }));

const mockedApiRequest = vi.mocked(apiRequest);

const AUTHOR = { id: 1, email: null };

const TAG_AXES = [
  {
    id: 1,
    name: "기분",
    maxSelect: 2,
    tags: [
      { id: 1, name: "힐링" },
      { id: 2, name: "몰입" },
    ],
  },
];

const LIST = {
  id: 1,
  title: "퇴근하고 한 판",
  intro: "가볍게 하기 좋아요",
  tagIds: [1],
  tagNames: ["힐링"],
  memberId: AUTHOR.id,
  createdAt: "2026-11-30T11:33:22.610283Z",
  saved: false,
  games: [
    { appId: 10, name: "스타듀 밸리", comment: "하루가 금방 가요" },
    { appId: 20, name: "A Short Hike", comment: null },
    { appId: 30, name: "언패킹", comment: "차분해져요" },
  ],
};

const fail = (status: number) => () => {
  throw new ApiError(status, "요청 실패");
};

interface MockServerOptions {
  handleMe?: () => unknown;
  handleList?: () => unknown;
  handleUpdate?: () => unknown;
}

function mockServer({
  handleMe = () => AUTHOR,
  handleList = () => LIST,
  handleUpdate = () => null,
}: MockServerOptions = {}) {
  mockedApiRequest.mockImplementation((async ({
    url = "",
    method,
  }: AxiosRequestConfig) => {
    if (url === "/members/me") return handleMe();
    if (url === "/curation-lists/1") {
      return method === "PUT" ? handleUpdate() : handleList();
    }
    if (url === "/tags") return TAG_AXES;
    if (/^\/games\/\d+\/detail$/.test(url)) {
      return { shortDescription: null, headerImageUrl: null };
    }
    throw new Error(`모킹하지 않은 요청이에요: ${method} ${url}`);
  }) as typeof apiRequest);
}

const listRequests = () =>
  mockedApiRequest.mock.calls
    .map(([config]) => config)
    .filter((config) => config.url === "/curation-lists/1");

function renderEditList() {
  renderWithQuery(
    <>
      <EditList id={1} />
      <Toaster />
    </>,
  );
}

const queryForm = () => screen.queryByRole("form", { name: "목록 수정" });

const findTextbox = (name: string) =>
  screen.findByRole<HTMLInputElement>("textbox", { name });

async function changeTitle(title: string) {
  const input = await findTextbox("제목 (필수)");
  await userEvent.clear(input);
  await userEvent.type(input, title);
}

const clickSubmit = () =>
  userEvent.click(screen.getByRole("button", { name: "수정 완료" }));

describe("목록 수정: 들어왔을 때", () => {
  it("작성자면 기존 값이 채워진 폼을 보여준다", async () => {
    mockServer();
    renderEditList();

    expect((await findTextbox("제목 (필수)")).value).toBe("퇴근하고 한 판");
    expect((await findTextbox("한 줄 소개 (필수)")).value).toBe(
      "가볍게 하기 좋아요",
    );
    expect((await findTextbox("스타듀 밸리 추천 코멘트")).value).toBe(
      "하루가 금방 가요",
    );
    // 코멘트가 null이면 빈 칸
    expect((await findTextbox("A Short Hike 추천 코멘트")).value).toBe("");
    // 첫 번째 게임만 대표
    expect(
      screen
        .getAllByRole("button", { name: /^대표/ })
        .map((button) => button.getAttribute("aria-label")),
    ).toEqual(["대표 해제", "대표로 지정", "대표로 지정"]);
    const selectedTag = await screen.findByRole("button", { name: "힐링" });
    expect(selectedTag.getAttribute("aria-pressed")).toBe("true");
    expect(
      screen.getByRole("button", { name: "몰입" }).getAttribute("aria-pressed"),
    ).toBe("false");
  });

  it("비로그인이면 폼 대신 로그인 안내를 보여준다", async () => {
    mockServer({ handleMe: fail(401) });
    renderEditList();

    expect(await screen.findByText("로그인이 필요해요")).toBeTruthy();
    expect(queryForm()).toBeNull();
  });

  it("작성자가 아니면 폼 대신 수정할 수 없다는 안내를 보여준다", async () => {
    mockServer({ handleMe: () => ({ id: 2, email: null }) });
    renderEditList();

    expect(await screen.findByText("수정할 수 없는 목록이에요")).toBeTruthy();
    expect(queryForm()).toBeNull();
  });

  it("내 정보가 오기 전에는 안내 화면 없이 불러오는 중만 보여준다", async () => {
    // 내 정보 응답이 오지 않는다
    mockServer({ handleMe: () => new Promise(() => {}) });
    renderEditList();
    // 목록 응답이 화면에 반영될 때까지 기다린다
    await act(() => new Promise((resolve) => setTimeout(resolve, 50)));

    expect(screen.getByText("목록을 불러오는 중이에요")).toBeTruthy();
  });

  it("없는 목록이면 찾을 수 없다고 보여준다", async () => {
    mockServer({ handleList: fail(404) });
    renderEditList();

    expect(await screen.findByText("목록을 찾을 수 없어요")).toBeTruthy();
  });

  it("조회에 실패하면 '다시 시도'로 실패한 조회를 모두 다시 불러온다", async () => {
    mockServer({ handleMe: fail(500), handleList: fail(500) });
    renderEditList();
    const retry = await screen.findByRole("button", { name: "다시 시도" });

    mockServer();
    await userEvent.click(retry);

    expect((await findTextbox("제목 (필수)")).value).toBe("퇴근하고 한 판");
  });
});

describe("목록 수정: 수정 완료", () => {
  it("고친 값을 대표 게임이 맨 앞인 순서로 보낸다", async () => {
    mockServer();
    renderEditList();

    await changeTitle("주말에 몰아서");
    await userEvent.click(await screen.findByRole("button", { name: "몰입" }));
    // 세 번째 게임(언패킹)을 대표로 바꾼다
    await userEvent.click(
      screen.getAllByRole("button", { name: "대표로 지정" })[1],
    );
    await clickSubmit();

    const request = listRequests().find(({ method }) => method === "PUT");
    expect(request?.data).toEqual({
      title: "주말에 몰아서",
      intro: "가볍게 하기 좋아요",
      tagIds: [1, 2],
      games: [
        { appId: 30, comment: "차분해져요", sortOrder: 1 },
        { appId: 10, comment: "하루가 금방 가요", sortOrder: 2 },
        { appId: 20, comment: "", sortOrder: 3 },
      ],
    });
  });

  it("성공하면 상세를 다시 조회하고 토스트와 함께 상세로 이동한다", async () => {
    mockServer();
    renderEditList();
    await findTextbox("제목 (필수)");

    await clickSubmit();

    await waitFor(() =>
      expect(useRouter().replace).toHaveBeenCalledExactlyOnceWith("/lists/1"),
    );
    expect(await screen.findAllByText("목록을 수정했어요.")).not.toHaveLength(
      0,
    );
    expect(listRequests().map(({ method = "GET" }) => method)).toEqual([
      "GET",
      "PUT",
      "GET",
    ]);
  });

  it.each([
    [403, "수정 권한이 없어요."],
    [401, "로그인이 필요해요. 다시 로그인해 주세요."],
    [500, "목록을 수정하지 못했어요."],
  ])(
    "%i로 실패하면 '%s' 토스트를 띄우고 고친 입력을 남긴다",
    async (status, message) => {
      mockServer({ handleUpdate: fail(status) });
      renderEditList();

      await changeTitle("주말에 몰아서");
      await clickSubmit();

      expect(await screen.findAllByText(message)).not.toHaveLength(0);
      expect(useRouter().replace).not.toHaveBeenCalled();
      expect((await findTextbox("제목 (필수)")).value).toBe("주말에 몰아서");
    },
  );
});
