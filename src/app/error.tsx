"use client";

import type { ErrorInfo } from "next/error";
import { PageLoadError } from "@/app/_components/page-load-error";

export default function ErrorPage({ retry }: ErrorInfo) {
  return (
    <main className="flex flex-1 items-center justify-center px-4 pt-12 pb-16">
      <PageLoadError onRetry={() => retry()} />
    </main>
  );
}
