import { Suspense } from "react";
import { ListDetail } from "@/app/lists/[id]/_components/list-detail";
import { ListDetailSkeleton } from "@/app/lists/[id]/_components/list-detail-skeleton";
import { PageLayout } from "@/components/page-layout";

export default function ListDetailPage({ params }: PageProps<"/lists/[id]">) {
  return (
    <PageLayout>
      <article className="mx-auto max-w-200 pt-8 pb-16">
        <Suspense fallback={<ListDetailSkeleton />}>
          {params.then(({ id }) => (
            <ListDetail id={Number(id)} />
          ))}
        </Suspense>
      </article>
    </PageLayout>
  );
}
