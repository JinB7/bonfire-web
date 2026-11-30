import { NewListForm } from "@/app/lists/new/_components/new-list-form";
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
      <NewListForm />
    </PageLayout>
  );
}
