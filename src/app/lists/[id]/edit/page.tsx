import { Suspense } from "react";
import { EditList } from "@/app/lists/[id]/edit/_components/edit-list";
import { EditListSkeleton } from "@/app/lists/[id]/edit/_components/edit-list-skeleton";
import { PageLayout } from "@/components/page-layout";

export default function EditListPage({
  params,
}: PageProps<"/lists/[id]/edit">) {
  return (
    <PageLayout>
      <h1 className="pt-8 pb-2 text-title-md text-fg">목록 수정</h1>
      <Suspense fallback={<EditListSkeleton />}>
        {params.then(({ id }) => (
          <EditList id={Number(id)} />
        ))}
      </Suspense>
    </PageLayout>
  );
}
