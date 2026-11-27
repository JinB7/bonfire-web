import { GamesSection } from "@/app/lists/new/_components/games-section";
import { TagsSection } from "@/app/lists/new/_components/tags-section";
import { PageLayout } from "@/components/page-layout";

export default function NewListPage() {
  return (
    <PageLayout>
      <div className="flex flex-col gap-2 pt-8 pb-2">
        <h1 className="text-title-md text-fg">목록 만들기</h1>
        <p className="text-body-sm text-fg-tertiary">
          게임을 담고, 어떤 상황에 추천하는지 고른 다음, 제목과 한 줄 소개를
          붙여주세요.
        </p>
      </div>

      <div className="flex flex-wrap items-start gap-12 pb-16">
        {/* form "목록 등록" 자리. 강조된 결과 없이 Enter를 누르면 GameSearch가 제출을 막지 않아 onSubmit에서 preventDefault가 필요하다 */}
        <div className="flex min-w-0 grow-999 basis-140 flex-col">
          <GamesSection />
          <TagsSection />

          <section
            aria-labelledby="info-title"
            className="flex flex-col gap-6 border-t pt-12"
          >
            <h2 id="info-title" className="text-heading-lg text-fg">
              제목과 소개
            </h2>
            {/* Field 제목(필수) + TextInput, Field 한 줄 소개(필수) + Textarea */}
          </section>
        </div>

        <aside
          aria-labelledby="preview-title"
          className="flex min-w-0 grow basis-80 flex-col gap-4 pt-8 lg:sticky lg:top-20"
        >
          <h2 id="preview-title" className="text-label-md text-fg">
            미리보기
          </h2>
          {/* h2 아래 gap-1 안내(대표 이미지 이름) → ListCard → 등록 조건 체크리스트 → Button primary "등록"(전체 폭) */}
        </aside>
      </div>
    </PageLayout>
  );
}
