import { act, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { AxiosRequestConfig } from "axios";
import { useRouter } from "next/navigation";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ListDetail } from "@/app/lists/[id]/_components/list-detail";
import { MyPage } from "@/app/me/_components/my-page";
import { Toaster } from "@/components/ui/toast";
import type { GameListSummary } from "@/features/game-list/types/game-list";
import { apiRequest } from "@/lib/api/client";
import { ApiError } from "@/lib/api/types";
import { renderWithQuery } from "@/test/test-utils";

vi.mock("@/lib/api/client", () => ({ apiRequest: vi.fn() }));

const mockedApiRequest = vi.mocked(apiRequest);

const ME_URL = "/members/me";
const MY_LISTS_URL = "/curation-lists/me";
const SAVED_LISTS_URL = "/curation-lists/me/saved";

const LOADING_TEXT = "목록을 불러오는 중이에요";
const LOAD_ERROR_TEXT = "목록을 불러오지 못했어요";
const LOGIN_REQUIRED_TEXT = "로그인이 필요해요";

function makeList(id: number, title: string): GameListSummary {
  return {
    id,
    title,
    intro: "한 줄 소개",
    gameCount: 7,
    headerImageUrl: null,
    previewGameNames: ["스타듀 밸리", "A Short Hike"],
    tagNames: ["힐링"],
    // 카드마다 다른 값이 보이는지 확인하려고 id를 그대로 쓴다
    saveCount: id,
  };
}

// 응답 순서를 그대로 쓰는지 보려고 id 순서와 다르게 둔다
const MY_LISTS = [
  makeList(41, "퇴근길 10분 게임"),
  makeList(42, "비 오는 밤에 켜는 게임"),
  makeList(23, "주말 아침 느긋한 게임"),
];
const SAVED_LISTS = [
  makeList(12, "친구와 웃으며 하는 게임"),
  makeList(30, "잔잔한 농장 게임"),
];
// 상세 화면(ListDetail)에서 저장하거나 저장을 취소할 목록
const DETAIL_LIST = makeList(1, "혼자 몰입하는 게임");

interface MockServerOptions {
  myLists?: GameListSummary[];
  savedLists?: GameListSummary[];
  /** 주면 삭제 요청이 이 상태 코드로 실패한다 */
  deleteFailure?: 404 | 500;
  /** url별로 조회에 응답하기 전에 부른다. 기다리게 하거나 던져서 실패시킨다 */
  before?: Record<string, () => void | Promise<void>>;
}

// 삭제·저장 결과가 이후 목록 응답에도 반영되는 서버를 흉내 낸다
function mockServer({
  myLists = MY_LISTS,
  savedLists = SAVED_LISTS,
  deleteFailure,
  before = {},
}: MockServerOptions = {}) {
  let mine = myLists;
  let saved = savedLists;

  mockedApiRequest.mockImplementation((async ({
    url = "",
    method = "GET",
  }: AxiosRequestConfig) => {
    if (method === "GET") {
      await before[url]?.();
      if (url === ME_URL) return { id: 1, email: null };
      if (url === MY_LISTS_URL) return mine;
      if (url === SAVED_LISTS_URL) return saved;
      if (url === "/curation-lists/1") {
        return {
          ...DETAIL_LIST,
          tagIds: [1],
          memberId: null,
          createdAt: "2026-11-30T11:33:22.610283Z",
          saved: saved.some(({ id }) => id === 1),
          games: [],
        };
      }
    }
    if (url === "/curation-lists/1/save") {
      saved = saved.filter(({ id }) => id !== 1);
      if (method === "POST") saved = [DETAIL_LIST, ...saved];
      return null;
    }
    if (method === "DELETE" && /^\/curation-lists\/\d+$/.test(url)) {
      // 404는 이미 지워진 목록이라 이후 응답에서도 빠진다
      if (deleteFailure !== 500) {
        mine = mine.filter(({ id }) => url !== `/curation-lists/${id}`);
      }
      if (deleteFailure) throw new ApiError(deleteFailure, "요청 실패");
      return null;
    }
    throw new Error(`모킹하지 않은 요청이에요: ${method} ${url}`);
  }) as typeof apiRequest);
}

const unauthorized = () => {
  throw new ApiError(401, "로그인이 필요합니다.");
};

const requests = (method: string, url: string) =>
  mockedApiRequest.mock.calls
    .map(([config]) => config)
    .filter(
      (config) => (config.method ?? "GET") === method && config.url === url,
    );

const deleteRequests = () =>
  mockedApiRequest.mock.calls
    .map(([config]) => config)
    .filter((config) => config.method === "DELETE");

// 응답 시점을 테스트에서 정한다. 불러오는 중 화면을 확인할 때 쓴다
function deferred() {
  let resolve!: () => void;
  const promise = new Promise<void>((res) => {
    resolve = res;
  });
  return { promise, resolve };
}

// "일어나지 않음"을 확인하기 전에 남은 렌더·이펙트·요청을 흘려보낸다
async function settle() {
  await act(() => new Promise((resolve) => setTimeout(resolve, 50)));
}

function renderMyPage() {
  renderWithQuery(
    <>
      <MyPage />
      <Toaster />
    </>,
  );
}

const tabNames = () =>
  screen.queryAllByRole("tab").map((tab) => tab.textContent);

const selectTab = (name: RegExp) =>
  userEvent.click(screen.getByRole("tab", { name }));

const isCardLink = (link: HTMLElement) =>
  /^\/lists\/\d+$/.test(link.getAttribute("href") ?? "");

// 지금 보이는 카드의 제목과 링크를 화면 순서대로 돌려준다
const visibleCards = () =>
  screen
    .queryAllByRole("link")
    .filter(isCardLink)
    .map((link) => ({
      title: within(link).getByRole("heading").textContent,
      href: link.getAttribute("href"),
    }));

const expectCards = (lists: GameListSummary[]) =>
  waitFor(() =>
    expect(visibleCards()).toEqual(
      lists.map(({ id, title }) => ({ title, href: `/lists/${id}` })),
    ),
  );

const linkHref = (name: string) =>
  screen.getByRole("link", { name }).getAttribute("href");

const queryDeleteDialog = () =>
  screen.queryByRole("dialog", { name: "목록을 삭제할까요?" });

async function openDeleteDialog(title: string) {
  await userEvent.click(screen.getByRole("button", { name: `${title} 삭제` }));
  await waitFor(() => expect(queryDeleteDialog()).not.toBeNull());
}

const confirmDelete = () =>
  userEvent.click(screen.getByRole("button", { name: "삭제" }));

// 문구는 보이는 토스트와 스크린 리더용 알림에 한 번씩 그려진다
const expectToast = async (message: string) =>
  expect(await screen.findAllByText(message)).not.toHaveLength(0);

beforeEach(() => {
  mockedApiRequest.mockReset();
});

describe("마이페이지 목록 조회", () => {
  it("두 목록을 모두 요청하고, '내 목록' 탭이 선택된 채 내 목록 카드를 응답 순서대로 보여준다", async () => {
    mockServer();
    renderMyPage();

    await expectCards(MY_LISTS);
    expect(
      screen
        .getByRole("tab", { name: /^내 목록/ })
        .getAttribute("aria-selected"),
    ).toBe("true");
    expect(requests("GET", MY_LISTS_URL)).not.toHaveLength(0);
    expect(requests("GET", SAVED_LISTS_URL)).not.toHaveLength(0);
  });

  it("탭 이름에 각 목록의 개수를 보여준다", async () => {
    mockServer();
    renderMyPage();

    await waitFor(() =>
      expect(tabNames()).toEqual(["내 목록 3", "저장한 목록 2"]),
    );
  });

  it.each([
    {
      name: "내 목록",
      url: MY_LISTS_URL,
      expected: ["내 목록", "저장한 목록 2"],
    },
    {
      name: "저장한 목록",
      url: SAVED_LISTS_URL,
      expected: ["내 목록 3", "저장한 목록"],
    },
  ])(
    "'$name'의 개수를 아직 모르면 그 탭만 숫자 없이 보여준다",
    async ({ url, expected }) => {
      mockServer({ before: { [url]: () => deferred().promise } });
      renderMyPage();

      await waitFor(() => expect(tabNames()).toEqual(expected));
    },
  );

  it("'저장한 목록' 탭을 누르면 저장한 목록 카드를 응답 순서대로 보여주고 수정·삭제는 없다", async () => {
    mockServer();
    renderMyPage();
    await expectCards(MY_LISTS);

    await selectTab(/^저장한 목록/);

    await expectCards(SAVED_LISTS);
    expect(screen.queryByRole("link", { name: /수정$/ })).toBeNull();
    expect(screen.queryByRole("button", { name: /삭제$/ })).toBeNull();
  });

  it("두 탭 모두 카드마다 응답의 저장 수를 보여준다", async () => {
    mockServer();
    renderMyPage();

    await expectCards(MY_LISTS);
    for (const { saveCount } of MY_LISTS) {
      expect(screen.getByText(`저장 ${saveCount}`)).toBeTruthy();
    }

    await selectTab(/^저장한 목록/);

    await expectCards(SAVED_LISTS);
    for (const { saveCount } of SAVED_LISTS) {
      expect(screen.getByText(`저장 ${saveCount}`)).toBeTruthy();
    }
  });
});

describe("마이페이지 불러오는 중", () => {
  it.each([
    { name: "내 정보", url: ME_URL },
    { name: "내 목록", url: MY_LISTS_URL },
  ])(
    "$name 응답을 기다리는 동안 스켈레톤을 보여주고, 응답이 오면 내 목록 카드로 바뀐다",
    async ({ url }) => {
      const response = deferred();
      mockServer({ before: { [url]: () => response.promise } });
      renderMyPage();

      expect(await screen.findByText(LOADING_TEXT)).toBeTruthy();
      expect(visibleCards()).toEqual([]);

      await act(async () => response.resolve());

      await expectCards(MY_LISTS);
      expect(screen.queryByText(LOADING_TEXT)).toBeNull();
    },
  );

  it("저장한 목록 응답을 기다리는 동안 '저장한 목록' 탭에 스켈레톤을 보여주고, 응답이 오면 카드로 바뀐다", async () => {
    const response = deferred();
    mockServer({ before: { [SAVED_LISTS_URL]: () => response.promise } });
    renderMyPage();
    await expectCards(MY_LISTS);

    await selectTab(/^저장한 목록/);

    expect(await screen.findByText(LOADING_TEXT)).toBeTruthy();

    await act(async () => response.resolve());

    await expectCards(SAVED_LISTS);
    expect(screen.queryByText(LOADING_TEXT)).toBeNull();
  });
});

describe("마이페이지 빈 상태", () => {
  it("내 목록이 0개면 '내 목록 0'과 함께 목록 만들기를 안내한다", async () => {
    mockServer({ myLists: [] });
    renderMyPage();

    await waitFor(() =>
      expect(tabNames()).toEqual(["내 목록 0", "저장한 목록 2"]),
    );
    expect(requests("GET", MY_LISTS_URL)).not.toHaveLength(0);
    expect(screen.getByText("첫 목록을 만들어보세요")).toBeTruthy();
    expect(linkHref("목록 만들기")).toBe("/lists/new");
  });

  it("저장한 목록이 0개면 '저장한 목록 0'과 함께 메인으로 안내한다", async () => {
    mockServer({ savedLists: [] });
    renderMyPage();

    await waitFor(() =>
      expect(tabNames()).toEqual(["내 목록 3", "저장한 목록 0"]),
    );
    expect(requests("GET", SAVED_LISTS_URL)).not.toHaveLength(0);

    await selectTab(/^저장한 목록/);

    expect(
      await screen.findByText("마음에 드는 목록을 저장해보세요"),
    ).toBeTruthy();
    expect(linkHref("메인으로")).toBe("/");
  });
});

describe("마이페이지 불러오기 실패", () => {
  const FAILURE_CASES = [
    {
      name: "내 목록",
      tab: /^내 목록/,
      url: MY_LISTS_URL,
      lists: MY_LISTS,
      otherTab: /^저장한 목록/,
      otherUrl: SAVED_LISTS_URL,
      otherLists: SAVED_LISTS,
      failedTabNames: ["내 목록", "저장한 목록 2"],
    },
    {
      name: "저장한 목록",
      tab: /^저장한 목록/,
      url: SAVED_LISTS_URL,
      lists: SAVED_LISTS,
      otherTab: /^내 목록/,
      otherUrl: MY_LISTS_URL,
      otherLists: MY_LISTS,
      failedTabNames: ["내 목록 3", "저장한 목록"],
    },
  ];

  const serverError = () => {
    throw new ApiError(500, "서버 오류");
  };

  it.each(FAILURE_CASES)(
    "'$name'만 불러오지 못하면 그 탭에만 에러를 보여주고 다른 탭은 정상으로 보여준다",
    async ({ tab, url, otherTab, otherLists, failedTabNames }) => {
      mockServer({ before: { [url]: serverError } });
      renderMyPage();
      await waitFor(() => expect(tabNames()).toEqual(failedTabNames));

      await selectTab(tab);

      expect(await screen.findByText(LOAD_ERROR_TEXT)).toBeTruthy();
      expect(screen.getByRole("button", { name: "다시 시도" })).toBeTruthy();

      await selectTab(otherTab);

      await expectCards(otherLists);
      expect(screen.queryByRole("button", { name: "다시 시도" })).toBeNull();
    },
  );

  it.each(FAILURE_CASES)(
    "'$name' 탭에서 '다시 시도'를 누르면 그 목록만 다시 요청해 보여준다",
    async ({ tab, url, lists, otherUrl, failedTabNames }) => {
      let failing = true;
      mockServer({
        before: {
          [url]: () => {
            if (failing) serverError();
          },
        },
      });
      renderMyPage();
      await waitFor(() => expect(tabNames()).toEqual(failedTabNames));
      await selectTab(tab);
      const retryButton = await screen.findByRole("button", {
        name: "다시 시도",
      });
      const requestCount = requests("GET", url).length;
      const otherRequestCount = requests("GET", otherUrl).length;
      const meRequestCount = requests("GET", ME_URL).length;

      failing = false;
      await userEvent.click(retryButton);

      await expectCards(lists);
      expect(screen.queryByText(LOAD_ERROR_TEXT)).toBeNull();
      expect(requests("GET", url)).toHaveLength(requestCount + 1);
      expect(requests("GET", otherUrl)).toHaveLength(otherRequestCount);
      expect(requests("GET", ME_URL)).toHaveLength(meRequestCount);
    },
  );

  it.each([
    ["서버 오류(500)", 500],
    ["네트워크 오류", null],
  ])(
    "내 정보를 %s로 불러오지 못하면 에러를 보여주고, '다시 시도'를 누르면 내 정보부터 다시 요청해 목록까지 보여준다",
    async (_, status) => {
      let failing = true;
      mockServer({
        before: {
          [ME_URL]: () => {
            if (failing) throw new ApiError(status, "요청 실패");
          },
        },
      });
      renderMyPage();

      expect(await screen.findByText(LOAD_ERROR_TEXT)).toBeTruthy();
      expect(screen.queryByText(LOGIN_REQUIRED_TEXT)).toBeNull();
      const meRequestCount = requests("GET", ME_URL).length;

      failing = false;
      await userEvent.click(screen.getByRole("button", { name: "다시 시도" }));

      await expectCards(MY_LISTS);
      expect(requests("GET", ME_URL)).toHaveLength(meRequestCount + 1);
      expect(tabNames()).toEqual(["내 목록 3", "저장한 목록 2"]);
    },
  );
});

describe("마이페이지 로그인 안내", () => {
  it("비로그인이면 탭 없이 로그인 안내를 보여주고 두 목록을 요청하지 않는다", async () => {
    mockServer({ before: { [ME_URL]: unauthorized } });
    renderMyPage();

    expect(await screen.findByText(LOGIN_REQUIRED_TEXT)).toBeTruthy();
    expect(linkHref("로그인")).toBe("/login");
    expect(tabNames()).toEqual([]);

    await settle();
    expect(requests("GET", MY_LISTS_URL)).toHaveLength(0);
    expect(requests("GET", SAVED_LISTS_URL)).toHaveLength(0);
  });

  it.each([
    { name: "두 목록", urls: [MY_LISTS_URL, SAVED_LISTS_URL] },
    { name: "내 목록", urls: [MY_LISTS_URL] },
    { name: "저장한 목록", urls: [SAVED_LISTS_URL] },
  ])(
    "내 정보는 있는데 $name 요청이 401이면 탭 없이 로그인 안내를 보여준다",
    async ({ urls }) => {
      // 목록이 401이면 로그인이 풀린 것이라, 내 정보를 다시 물어도 401이다
      let loggedIn = true;
      const expire = () => {
        loggedIn = false;
        unauthorized();
      };
      mockServer({
        before: {
          [ME_URL]: () => {
            if (!loggedIn) unauthorized();
          },
          ...Object.fromEntries(urls.map((url) => [url, expire])),
        },
      });
      renderMyPage();

      expect(await screen.findByText(LOGIN_REQUIRED_TEXT)).toBeTruthy();
      expect(linkHref("로그인")).toBe("/login");
      expect(tabNames()).toEqual([]);
      expect(screen.queryByText(LOAD_ERROR_TEXT)).toBeNull();
    },
  );
});

describe("마이페이지 목록 수정·삭제", () => {
  const [FIRST, TARGET, LAST] = MY_LISTS;

  it("내 목록 카드마다 '{제목} 수정' 링크가 수정 페이지로 간다", async () => {
    mockServer();
    renderMyPage();
    await expectCards(MY_LISTS);

    expect(MY_LISTS.map(({ title }) => linkHref(`${title} 수정`))).toEqual([
      "/lists/41/edit",
      "/lists/42/edit",
      "/lists/23/edit",
    ]);
  });

  it("'{제목} 삭제'를 누르면 요청 없이 확인 창을 띄우고 '취소'를 누르면 요청 없이 닫는다", async () => {
    mockServer();
    renderMyPage();
    await expectCards(MY_LISTS);

    await openDeleteDialog(TARGET.title);
    expect(deleteRequests()).toHaveLength(0);

    await userEvent.click(screen.getByRole("button", { name: "취소" }));

    await waitFor(() => expect(queryDeleteDialog()).toBeNull());
    expect(deleteRequests()).toHaveLength(0);
    await expectCards(MY_LISTS);
  });

  it("확인 창에서 '삭제'를 누르면 누른 카드의 id로 삭제 요청을 한 번 보낸다", async () => {
    mockServer();
    renderMyPage();
    await expectCards(MY_LISTS);

    await openDeleteDialog(TARGET.title);
    await confirmDelete();
    await settle();

    expect(deleteRequests()).toEqual([
      { url: "/curation-lists/42", method: "DELETE" },
    ]);
  });

  it("삭제에 성공하면 확인 창을 닫고 토스트를 띄우며, 이동 없이 카드가 빠지고 탭 숫자가 줄어든다", async () => {
    mockServer();
    renderMyPage();
    await expectCards(MY_LISTS);

    await openDeleteDialog(TARGET.title);
    await confirmDelete();

    await expectToast("목록을 삭제했어요.");
    await waitFor(() => expect(queryDeleteDialog()).toBeNull());
    await expectCards([FIRST, LAST]);
    expect(tabNames()).toEqual(["내 목록 2", "저장한 목록 2"]);

    await settle();
    expect(useRouter().replace).not.toHaveBeenCalled();
    expect(useRouter().push).not.toHaveBeenCalled();
  });

  it("마지막 하나를 삭제해도 토스트를 띄우고 확인 창을 닫으며, 빈 상태와 '내 목록 0'을 보여준다", async () => {
    mockServer({ myLists: [TARGET] });
    renderMyPage();
    await expectCards([TARGET]);

    await openDeleteDialog(TARGET.title);
    await confirmDelete();

    await expectToast("목록을 삭제했어요.");
    await waitFor(() => expect(queryDeleteDialog()).toBeNull());
    expect(await screen.findByText("첫 목록을 만들어보세요")).toBeTruthy();
    await waitFor(() =>
      expect(tabNames()).toEqual(["내 목록 0", "저장한 목록 2"]),
    );
  });

  it("삭제가 500으로 실패하면 토스트를 띄우고 확인 창과 카드를 그대로 둔다", async () => {
    mockServer({ deleteFailure: 500 });
    renderMyPage();
    await expectCards(MY_LISTS);

    await openDeleteDialog(TARGET.title);
    await confirmDelete();

    await expectToast("목록을 삭제하지 못했어요.");
    await settle();
    expect(queryDeleteDialog()).not.toBeNull();

    // 확인 창이 떠 있는 동안 뒤 화면은 역할로 찾을 수 없어서 닫고 확인한다
    await userEvent.click(screen.getByRole("button", { name: "취소" }));
    await expectCards(MY_LISTS);
    expect(tabNames()).toEqual(["내 목록 3", "저장한 목록 2"]);
  });

  it("이미 삭제된 목록(404)이면 토스트로 알리고 확인 창을 닫으며 카드가 빠진다", async () => {
    mockServer({ deleteFailure: 404 });
    renderMyPage();
    await expectCards(MY_LISTS);

    await openDeleteDialog(TARGET.title);
    await confirmDelete();

    await expectToast("이미 삭제된 목록이에요.");
    await waitFor(() => expect(queryDeleteDialog()).toBeNull());
    await expectCards([FIRST, LAST]);
    expect(tabNames()).toEqual(["내 목록 2", "저장한 목록 2"]);
  });
});

describe("목록 상세에서 저장한 뒤 마이페이지", () => {
  it.each([
    {
      name: "저장하면",
      savedLists: SAVED_LISTS,
      button: "저장 1",
      savedTab: "저장한 목록 3",
    },
    {
      name: "저장을 취소하면",
      savedLists: [DETAIL_LIST, ...SAVED_LISTS],
      button: "저장됨 1",
      savedTab: "저장한 목록 2",
    },
  ])(
    "상세에서 $name 저장한 목록을 다시 받는다",
    async ({ savedLists, button, savedTab }) => {
      mockServer({ savedLists });
      renderWithQuery(
        <>
          <MyPage />
          <ListDetail id={1} />
        </>,
      );
      await waitFor(() =>
        expect(requests("GET", SAVED_LISTS_URL)).toHaveLength(1),
      );

      await userEvent.click(
        await screen.findByRole("button", { name: button }),
      );

      await waitFor(() =>
        expect(requests("GET", SAVED_LISTS_URL)).toHaveLength(2),
      );
      await waitFor(() => expect(tabNames()).toContain(savedTab));
    },
  );
});
