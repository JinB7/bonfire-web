import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { AxiosRequestConfig } from "axios";
import { useRouter } from "next/navigation";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ListDetail } from "@/app/lists/[id]/_components/list-detail";
import { Toaster } from "@/components/ui/toast";
import { useGameLists } from "@/features/game-list/hooks/use-game-lists";
import { useMe } from "@/features/member/hooks/use-me";
import { apiRequest } from "@/lib/api/client";
import { ApiError } from "@/lib/api/types";
import { renderWithQuery } from "@/test/test-utils";

vi.mock("@/lib/api/client", () => ({ apiRequest: vi.fn() }));

const mockedApiRequest = vi.mocked(apiRequest);

const LIST = {
  id: 1,
  title: "퇴근하고 한 판",
  intro: "가볍게 하기 좋아요",
  tagNames: ["한두 시간"],
  memberId: null,
  createdAt: "2026-11-30T11:33:22.610283Z",
  saveCount: 3,
  games: [],
};

const unauthorized = () => {
  throw new ApiError(401, "로그인이 필요합니다.");
};

interface MockServerOptions {
  saved?: boolean;
  handleMe?: () => unknown;
  handleSave?: () => unknown;
}

function mockServer({
  saved = false,
  handleMe = () => ({ id: 1, email: null }),
  handleSave = () => null,
}: MockServerOptions) {
  mockedApiRequest.mockImplementation((async (config: AxiosRequestConfig) => {
    if (config.url === "/members/me") return handleMe();
    if (config.url === "/curation-lists/1") return { ...LIST, saved };
    if (config.url === "/curation-lists/1/save") return handleSave();
    throw new Error(`모킹하지 않은 요청이에요: ${config.url}`);
  }) as typeof apiRequest);
}

function saveRequestMethods() {
  return mockedApiRequest.mock.calls
    .map(([config]) => config)
    .filter((config) => config.url === "/curation-lists/1/save")
    .map((config) => config.method);
}

// 로그인 여부 응답이 도착했는지 화면에서 알 수 있게 한다 (실제로는 헤더가 부른다)
function MeStatus() {
  const { isPending } = useMe();
  return isPending ? null : <p>내 정보 확인됨</p>;
}

async function renderListDetail() {
  renderWithQuery(
    <>
      <MeStatus />
      <ListDetail id={1} />
      <Toaster />
    </>,
  );
  await screen.findByText("내 정보 확인됨");
}

const findToggle = (label: string, count = LIST.saveCount) =>
  screen.findByRole("button", { name: `${label} ${count}` });

beforeEach(() => {
  mockedApiRequest.mockReset();
});

describe("목록 저장", () => {
  it("저장한 목록이면 '저장됨'으로 보여준다", async () => {
    mockServer({ saved: true });
    await renderListDetail();

    const toggle = await findToggle("저장됨");
    expect(toggle.getAttribute("aria-pressed")).toBe("true");
  });

  it("저장하지 않은 목록을 누르면 저장하고 '저장됨'으로 바뀐다", async () => {
    mockServer({ saved: false });
    await renderListDetail();

    await userEvent.click(await findToggle("저장"));

    expect(await findToggle("저장됨", 4)).toBeTruthy();
    expect(saveRequestMethods()).toEqual(["POST"]);
  });

  it("저장한 목록을 누르면 저장을 취소하고 '저장'으로 바뀐다", async () => {
    mockServer({ saved: true });
    await renderListDetail();

    await userEvent.click(await findToggle("저장됨"));

    expect(await findToggle("저장", 2)).toBeTruthy();
    expect(saveRequestMethods()).toEqual(["DELETE"]);
  });

  it("비로그인이면 요청하지 않고 로그인 안내를 띄운다", async () => {
    mockServer({ handleMe: unauthorized });
    await renderListDetail();

    await userEvent.click(await findToggle("저장"));

    expect(await screen.findByRole("dialog")).toBeTruthy();
    expect(
      screen.getByRole("link", { name: "로그인" }).getAttribute("href"),
    ).toBe("/login");
    expect(saveRequestMethods()).toEqual([]);

    await userEvent.click(screen.getByRole("button", { name: "취소" }));

    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect((await findToggle("저장")).getAttribute("aria-pressed")).toBe(
      "false",
    );
  });

  it("보는 사이 로그인이 풀려 401이 오면 로그인 안내를 띄운다", async () => {
    mockServer({ handleSave: unauthorized });
    await renderListDetail();

    await userEvent.click(await findToggle("저장"));

    expect(await screen.findByRole("dialog")).toBeTruthy();
  });

  it.each([
    { saved: false, label: "저장", message: "목록을 저장하지 못했어요." },
    { saved: true, label: "저장됨", message: "저장을 취소하지 못했어요." },
  ])(
    "'$label'에서 요청이 실패하면 상태를 그대로 두고 토스트를 띄운다",
    async ({ saved, label, message }) => {
      mockServer({
        saved,
        handleSave: () => {
          throw new ApiError(500, "서버 오류");
        },
      });
      await renderListDetail();

      await userEvent.click(await findToggle(label));

      expect((await screen.findAllByText(message)).length).toBeGreaterThan(0);
      expect(await findToggle(label)).toBeTruthy();
      expect(screen.queryByRole("dialog")).toBeNull();
    },
  );
});

describe("목록 관리 메뉴", () => {
  function mockListOfMember1(meId: number) {
    mockedApiRequest.mockImplementation((async (config: AxiosRequestConfig) => {
      if (config.url === "/members/me") return { id: meId, email: null };
      if (config.url === "/curation-lists/1") return { ...LIST, memberId: 1 };
      throw new Error(`모킹하지 않은 요청이에요: ${config.url}`);
    }) as typeof apiRequest);
  }

  it("작성자면 '더보기'에 수정 페이지로 가는 '수정'이 있다", async () => {
    mockListOfMember1(1);
    await renderListDetail();

    await userEvent.click(
      await screen.findByRole("button", { name: "더보기" }),
    );

    const editLink = await screen.findByRole("menuitem", { name: "수정" });
    expect(editLink.getAttribute("href")).toBe("/lists/1/edit");
  });

  it("작성자가 아니면 '더보기'가 없다", async () => {
    mockListOfMember1(2);
    await renderListDetail();

    await screen.findByRole("heading", { name: LIST.title });
    expect(screen.queryByRole("button", { name: "더보기" })).toBeNull();
  });
});

describe("목록 삭제", () => {
  function mockMyList(handleDelete: () => unknown = () => null) {
    mockedApiRequest.mockImplementation((async ({
      url,
      method,
    }: AxiosRequestConfig) => {
      if (url === "/members/me") return { id: 1, email: null };
      if (url === "/curation-lists") {
        return { items: [], nextCursor: null, hasNext: false };
      }
      if (url === "/curation-lists/1") {
        return method === "DELETE" ? handleDelete() : { ...LIST, memberId: 1 };
      }
      throw new Error(`모킹하지 않은 요청이에요: ${method} ${url}`);
    }) as typeof apiRequest);
  }

  const requests = (method: string, url: string) =>
    mockedApiRequest.mock.calls
      .map(([config]) => config)
      .filter(
        (config) => (config.method ?? "GET") === method && config.url === url,
      );

  const deleteRequests = () => requests("DELETE", "/curation-lists/1");

  const queryDeleteDialog = () =>
    screen.queryByRole("dialog", { name: "목록을 삭제할까요?" });

  const getDeleteButton = () =>
    screen.getByRole<HTMLButtonElement>("button", { name: "삭제" });

  async function openMenu() {
    await userEvent.click(
      await screen.findByRole("button", { name: "더보기" }),
    );
  }

  async function openDeleteDialog() {
    await openMenu();
    await userEvent.click(
      await screen.findByRole("menuitem", { name: "삭제" }),
    );
    await waitFor(() => expect(queryDeleteDialog()).not.toBeNull());
  }

  // 홈의 목록 조회를 대신한다
  function HomeLists() {
    useGameLists([]);
    return null;
  }

  it("작성자면 '더보기'에 '삭제'가 있다", async () => {
    mockMyList();
    await renderListDetail();

    await openMenu();

    expect(await screen.findByRole("menuitem", { name: "삭제" })).toBeTruthy();
  });

  it("'삭제'를 누르면 요청 없이 확인 다이얼로그를 띄우고 '취소'를 누르면 닫는다", async () => {
    mockMyList();
    await renderListDetail();

    await openDeleteDialog();
    expect(deleteRequests()).toHaveLength(0);

    await userEvent.click(screen.getByRole("button", { name: "취소" }));

    await waitFor(() => expect(queryDeleteDialog()).toBeNull());
    expect(deleteRequests()).toHaveLength(0);
  });

  it("다이얼로그에서 '삭제'를 누르면 삭제 요청을 한 번 보낸다", async () => {
    mockMyList();
    await renderListDetail();

    await openDeleteDialog();
    await userEvent.click(getDeleteButton());

    expect(deleteRequests()).toEqual([
      { url: "/curation-lists/1", method: "DELETE" },
    ]);
  });

  it("성공하면 다이얼로그를 닫고 토스트와 함께 홈으로 이동한다", async () => {
    mockMyList();
    await renderListDetail();

    await openDeleteDialog();
    await userEvent.click(getDeleteButton());

    await waitFor(() =>
      expect(useRouter().replace).toHaveBeenCalledExactlyOnceWith("/"),
    );
    expect(await screen.findAllByText("목록을 삭제했어요.")).not.toHaveLength(
      0,
    );
    await waitFor(() => expect(queryDeleteDialog()).toBeNull());
  });

  it("성공하면 홈 목록은 다시 받고 삭제한 목록의 상세는 다시 요청하지 않는다", async () => {
    mockMyList();
    renderWithQuery(
      <>
        <HomeLists />
        <ListDetail id={1} />
      </>,
    );

    await openDeleteDialog();
    await userEvent.click(getDeleteButton());

    await waitFor(() =>
      expect(requests("GET", "/curation-lists")).toHaveLength(2),
    );
    await waitFor(() => expect(useRouter().replace).toHaveBeenCalled());
    expect(requests("GET", "/curation-lists/1")).toHaveLength(1);
  });

  it.each([
    [403, "삭제 권한이 없어요."],
    [401, "로그인이 필요해요. 다시 로그인해 주세요."],
    [500, "목록을 삭제하지 못했어요."],
  ])(
    "%i로 실패하면 '%s' 토스트를 띄우고 다이얼로그를 그대로 둔다",
    async (status, message) => {
      mockMyList(() => {
        throw new ApiError(status, "요청 실패");
      });
      await renderListDetail();

      await openDeleteDialog();
      await userEvent.click(getDeleteButton());

      expect(await screen.findAllByText(message)).not.toHaveLength(0);
      expect(queryDeleteDialog()).not.toBeNull();
      expect(useRouter().replace).not.toHaveBeenCalled();
    },
  );

  it("이미 삭제된 목록(404)이면 다이얼로그를 닫고 알린 뒤 홈 목록을 다시 받고 홈으로 이동한다", async () => {
    mockMyList(() => {
      throw new ApiError(404, "존재하지 않는 큐레이션 리스트입니다. id=1");
    });
    renderWithQuery(
      <>
        <HomeLists />
        <ListDetail id={1} />
        <Toaster />
      </>,
    );

    await openDeleteDialog();
    await userEvent.click(getDeleteButton());

    expect(
      await screen.findAllByText("이미 삭제된 목록이에요."),
    ).not.toHaveLength(0);
    await waitFor(() => expect(queryDeleteDialog()).toBeNull());
    expect(useRouter().replace).toHaveBeenCalledExactlyOnceWith("/");
    expect(requests("GET", "/curation-lists")).toHaveLength(2);
    expect(requests("GET", "/curation-lists/1")).toHaveLength(1);
  });

  it("삭제하는 동안 '삭제' 버튼을 비활성화해 두 번 보내지 않는다", async () => {
    // 삭제 응답이 오지 않는다
    mockMyList(() => new Promise(() => {}));
    await renderListDetail();

    await openDeleteDialog();
    await userEvent.click(getDeleteButton());

    await waitFor(() => expect(getDeleteButton().disabled).toBe(true));
    await userEvent.click(getDeleteButton());
    expect(deleteRequests()).toHaveLength(1);
  });
});
