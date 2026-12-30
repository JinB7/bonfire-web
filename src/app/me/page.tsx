import { UserRound } from "lucide-react";
import { MyPage } from "@/app/me/_components/my-page";
import { PageLayout } from "@/components/page-layout";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export default function MePage() {
  return (
    <PageLayout>
      <div className="flex items-center gap-3 py-8">
        {/* 회원 이름과 프로필 사진이 아직 없어서 사람 아이콘으로 대신한다 */}
        <Avatar size="lg" aria-hidden>
          <AvatarFallback>
            <UserRound className="size-icon-md" strokeWidth={1.75} />
          </AvatarFallback>
        </Avatar>
        <h1 className="text-title-md text-fg">마이페이지</h1>
      </div>

      <MyPage />
    </PageLayout>
  );
}
