import { SituationFeed } from "@/app/_components/situation-feed";
import { PageLayout } from "@/components/page-layout";

export default function Home() {
  return (
    <PageLayout>
      <h1 className="py-8 text-title-md text-fg">
        지금 내 상태에 맞는 게임 목록
      </h1>

      <div className="flex flex-wrap items-start gap-8 pb-16">
        <SituationFeed />
      </div>
    </PageLayout>
  );
}
