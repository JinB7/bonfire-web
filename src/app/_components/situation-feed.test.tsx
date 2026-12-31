import { act, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { AxiosRequestConfig } from "axios";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SituationFeed } from "@/app/_components/situation-feed";
import type {
  GameListPage,
  GameListSummary,
} from "@/features/game-list/types/game-list";
import { apiRequest } from "@/lib/api/client";
import { ApiError } from "@/lib/api/types";
import { renderWithQuery } from "@/test/test-utils";

vi.mock("@/lib/api/client", () => ({ apiRequest: vi.fn() }));

const mockedApiRequest = vi.mocked(apiRequest);

interface ListParams {
  cursorId?: number;
  tagIds?: string;
}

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
  {
    id: 2,
    name: "장르",
    maxSelect: 2,
    tags: [
      { id: 5, name: "인디" },
      { id: 6, name: "퍼즐" },
    ],
  },
];

function makeList(
  id: number,
  title: string,
  tagNames: string[],
): GameListSummary {
  return {
    id,
    title,
    intro: "한 줄 소개",
    gameCount: 7,
    headerImageUrl: null,
    previewGameNames: ["스타듀 밸리", "A Short Hike"],
    tagNames,
    // 카드마다 다른 값이 보이는지 확인하려고 id를 그대로 쓴다
    saveCount: id,
  };
}

const FIRST_PAGE: GameListPage = {
  items: [
    makeList(42, "비 오는 밤에 켜는 게임", ["힐링", "인디"]),
    makeList(41, "퇴근길 10분 게임", ["몰입"]),
  ],
  nextCursor: 23,
  hasNext: true,
};
const LAST_PAGE: GameListPage = {
  items: [makeList(22, "주말 아침 느긋한 게임", ["힐링"])],
  nextCursor: null,
  hasNext: false,
};
// 응답 카드의 tagNames가 선택한 태그(힐링)와 달라도 화면에 그대로 보여야 한다
const HEALING_PAGE: GameListPage = {
  items: [makeList(30, "잔잔한 농장 게임", ["공포", "액션"])],
  nextCursor: 17,
  hasNext: true,
};

const LOADING_TEXT = "목록을 불러오는 중이에요";

function toListParams(config: AxiosRequestConfig): ListParams {
  return { cursorId: config.params?.cursorId, tagIds: config.params?.tagIds };
}

// 태그는 고정 응답, 목록은 테스트마다 params에 따라 응답을 정한다
function mockApi(
  handleListRequest: (
    params: ListParams,
  ) => GameListPage | Promise<GameListPage>,
) {
  mockedApiRequest.mockImplementation((async (config: AxiosRequestConfig) => {
    if (config.url === "/tags") return TAG_AXES;
    if (config.url === "/curation-lists") {
      return handleListRequest(toListParams(config));
    }
    throw new Error(`모킹하지 않은 요청이에요: ${config.url}`);
  }) as typeof apiRequest);
}

function listRequests() {
  return mockedApiRequest.mock.calls
    .map(([config]) => config)
    .filter((config) => config.url === "/curation-lists")
    .map(toListParams);
}

// 응답 시점을 테스트에서 정한다. 불러오는 중 화면을 확인할 때 쓴다
function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((res) => {
    resolve = res;
  });
  return { promise, resolve };
}

// jsdom에는 IntersectionObserver가 없어서 가짜로 넣는다.
// scrollToListEnd()가 살아 있는 observer 콜백을 모두 isIntersecting: true로 부른다
const observerCallbacks = new Set<IntersectionObserverCallback>();

class FakeIntersectionObserver {
  private readonly callback: IntersectionObserverCallback;

  constructor(callback: IntersectionObserverCallback) {
    this.callback = callback;
    observerCallbacks.add(callback);
  }

  observe() {}

  disconnect() {
    observerCallbacks.delete(this.callback);
  }
}

async function scrollToListEnd() {
  await act(async () => {
    observerCallbacks.forEach((callback) =>
      callback(
        [{ isIntersecting: true } as IntersectionObserverEntry],
        {} as IntersectionObserver,
      ),
    );
  });
}

// 요청이 "일어나지 않음"을 확인하기 전에 남은 렌더·이펙트·요청을 흘려보낸다
async function settle() {
  await act(() => new Promise((resolve) => setTimeout(resolve, 50)));
}

function expectBelow(upper: Element, lower: Element) {
  expect(
    upper.compareDocumentPosition(lower) & Node.DOCUMENT_POSITION_FOLLOWING,
  ).toBeTruthy();
}

beforeEach(() => {
  observerCallbacks.clear();
  vi.stubGlobal("IntersectionObserver", FakeIntersectionObserver);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("홈 큐레이션 목록 피드", () => {
  it("첫 진입 시 커서·태그 없이 요청하고, 스켈레톤 뒤에 카드와 개수 없는 '전체 목록'을 보여준다", async () => {
    const firstPage = deferred<GameListPage>();
    mockApi(() => firstPage.promise);
    renderWithQuery(<SituationFeed />);

    expect(await screen.findByText(LOADING_TEXT)).toBeTruthy();
    await waitFor(() =>
      expect(listRequests()).toEqual([
        { cursorId: undefined, tagIds: undefined },
      ]),
    );

    await act(async () => firstPage.resolve(FIRST_PAGE));

    expect(await screen.findByText("비 오는 밤에 켜는 게임")).toBeTruthy();
    expect(screen.getByText("퇴근길 10분 게임")).toBeTruthy();
    expect(screen.queryByText(LOADING_TEXT)).toBeNull();
    expect(screen.getByText("전체 목록")).toBeTruthy();
  });

  it("카드마다 응답의 저장 수를 보여준다", async () => {
    mockApi(() => FIRST_PAGE);
    renderWithQuery(<SituationFeed />);

    expect(await screen.findByText("저장 42")).toBeTruthy();
    expect(screen.getByText("저장 41")).toBeTruthy();
  });

  it("필터 칩을 고르면 tagIds로 첫 페이지를 다시 요청하고, 응답 카드를 거르지 않고 보여주며 선택 태그 이름을 문구에 보여준다", async () => {
    const user = userEvent.setup();
    mockApi(({ tagIds }) => {
      if (tagIds === "1") return HEALING_PAGE;
      if (tagIds === "1,5") return LAST_PAGE;
      return FIRST_PAGE;
    });
    renderWithQuery(<SituationFeed />);
    await screen.findByText("비 오는 밤에 켜는 게임");

    await user.click(await screen.findByRole("button", { name: "힐링" }));

    expect(await screen.findByText("잔잔한 농장 게임")).toBeTruthy();
    expect(screen.queryByText("비 오는 밤에 켜는 게임")).toBeNull();
    expect(screen.getByText("힐링에 맞는 목록")).toBeTruthy();
    expect(listRequests().at(-1)).toEqual({ cursorId: undefined, tagIds: "1" });

    await user.click(screen.getByRole("button", { name: "인디" }));

    expect(await screen.findByText("주말 아침 느긋한 게임")).toBeTruthy();
    expect(screen.getByText("힐링 · 인디에 맞는 목록")).toBeTruthy();
    expect(listRequests().at(-1)).toEqual({
      cursorId: undefined,
      tagIds: "1,5",
    });
  });

  it("필터를 바꿔 새 결과를 기다리는 동안 스켈레톤을 보여주고 이전 필터의 카드는 숨긴다", async () => {
    const user = userEvent.setup();
    const healingPage = deferred<GameListPage>();
    mockApi(({ tagIds }) =>
      tagIds === "1" ? healingPage.promise : FIRST_PAGE,
    );
    renderWithQuery(<SituationFeed />);
    await screen.findByText("비 오는 밤에 켜는 게임");

    await user.click(await screen.findByRole("button", { name: "힐링" }));

    expect(await screen.findByText(LOADING_TEXT)).toBeTruthy();
    expect(screen.queryByText("비 오는 밤에 켜는 게임")).toBeNull();

    await act(async () => healingPage.resolve(HEALING_PAGE));

    expect(await screen.findByText("잔잔한 농장 게임")).toBeTruthy();
    expect(screen.queryByText(LOADING_TEXT)).toBeNull();
  });

  it("목록 끝이 보이고 hasNext가 true면 tagIds를 유지한 채 nextCursor로 다음 페이지를 요청해 아래에 이어 붙인다", async () => {
    const user = userEvent.setup();
    mockApi(({ cursorId, tagIds }) => {
      if (tagIds !== "1") return FIRST_PAGE;
      return cursorId === 17 ? LAST_PAGE : HEALING_PAGE;
    });
    renderWithQuery(<SituationFeed />);
    await screen.findByText("비 오는 밤에 켜는 게임");
    await user.click(await screen.findByRole("button", { name: "힐링" }));
    await screen.findByText("잔잔한 농장 게임");

    await scrollToListEnd();

    await waitFor(() =>
      expect(listRequests().at(-1)).toEqual({ cursorId: 17, tagIds: "1" }),
    );
    const nextPageCard = await screen.findByText("주말 아침 느긋한 게임");
    expectBelow(screen.getByText("잔잔한 농장 게임"), nextPageCard);
  });

  it("hasNext가 false면 목록 끝이 보여도 다음 페이지를 요청하지 않는다", async () => {
    mockApi(() => LAST_PAGE);
    renderWithQuery(<SituationFeed />);
    await screen.findByText("주말 아침 느긋한 게임");

    await scrollToListEnd();
    await settle();

    expect(listRequests()).toHaveLength(1);
  });

  it("다음 페이지 요청이 실패하면 카드를 그대로 두고 '다시 시도'를 보여주며, 누르면 같은 cursorId로 다시 요청한다", async () => {
    const user = userEvent.setup();
    let nextPageAttempts = 0;
    mockApi(async ({ cursorId }) => {
      if (cursorId !== 23) return FIRST_PAGE;
      nextPageAttempts += 1;
      if (nextPageAttempts === 1) {
        throw new ApiError(500, "서버에 문제가 생겼어요");
      }
      return LAST_PAGE;
    });
    renderWithQuery(<SituationFeed />);
    await screen.findByText("비 오는 밤에 켜는 게임");

    await scrollToListEnd();

    const retryButton = await screen.findByRole("button", {
      name: "다시 시도",
    });
    expectBelow(screen.getByText("퇴근길 10분 게임"), retryButton);
    // 버튼을 누르기 전에는 다시 요청하지 않는다
    await settle();
    expect(listRequests()).toHaveLength(2);

    await user.click(retryButton);

    expect(await screen.findByText("주말 아침 느긋한 게임")).toBeTruthy();
    expect(screen.getByText("비 오는 밤에 켜는 게임")).toBeTruthy();
    expect(listRequests().at(-1)).toEqual({
      cursorId: 23,
      tagIds: undefined,
    });
  });

  it("첫 페이지 요청이 실패하면 에러 화면을 보여주고, '다시 시도'를 누르면 다시 요청한다", async () => {
    const user = userEvent.setup();
    let attempts = 0;
    mockApi(async () => {
      attempts += 1;
      if (attempts === 1) throw new ApiError(500, "서버에 문제가 생겼어요");
      return FIRST_PAGE;
    });
    renderWithQuery(<SituationFeed />);

    expect(await screen.findByText("목록을 불러오지 못했어요")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "다시 시도" }));

    expect(await screen.findByText("비 오는 밤에 켜는 게임")).toBeTruthy();
  });

  it("첫 페이지 items가 비면 빈 상태를 보여준다", async () => {
    mockApi(() => ({ items: [], nextCursor: null, hasNext: false }));
    renderWithQuery(<SituationFeed />);

    expect(
      await screen.findByText("이 상황의 목록이 아직 없어요"),
    ).toBeTruthy();
  });
});
