"use client";

import { Toast as ToastPrimitive } from "@base-ui/react/toast";
import { CircleAlertIcon } from "lucide-react";
import { cn } from "@/lib/styles/utils";

interface ToastOptions {
  title: string;
  type?: "error";
}

const toastManager = ToastPrimitive.createToastManager();

const toast = {
  // 에러는 role="alert"로 읽혀야 해서 priority를 type에 맞춰 정한다
  add: ({ title, type }: ToastOptions) =>
    toastManager.add({
      title,
      type,
      priority: type === "error" ? "high" : "low",
    }),
};

function ToastViewport({ className, ...props }: ToastPrimitive.Viewport.Props) {
  return (
    // z-110: 헤더와 Dialog(z-50) 위에 보인다
    <ToastPrimitive.Viewport
      data-slot="toast-viewport"
      aria-label="알림"
      className={cn(
        "fixed inset-x-4 bottom-6 z-110 mx-auto grid w-fit max-w-[400px] grid-cols-1 justify-items-center rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring",
        className,
      )}
      {...props}
    />
  );
}

// 사라지는 토스트와 새 토스트가 겹치는 동안 밀리지 않게 같은 칸에 둔다
// transition-none: 없으면 duration-normal 때문에 포커스 테두리까지 전환된다
function Toast({ className, ...props }: ToastPrimitive.Root.Props) {
  return (
    <ToastPrimitive.Root
      data-slot="toast"
      swipeDirection={[]}
      className={cn(
        "col-start-1 row-start-1 flex h-control-lg max-w-full animate-in items-center gap-2 rounded-lg border border-line-strong bg-surface-overlay px-4 py-3 text-body-sm text-fg transition-none duration-normal ease-out fade-in focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring data-ending-style:animate-out data-ending-style:fade-out data-limited:hidden motion-reduce:animate-none motion-reduce:data-ending-style:animate-none",
        className,
      )}
      {...props}
    />
  );
}

function ToastTitle({ className, ...props }: ToastPrimitive.Title.Props) {
  return (
    <ToastPrimitive.Title
      data-slot="toast-title"
      render={<span />}
      className={cn("min-w-0 truncate", className)}
      {...props}
    />
  );
}

function ToastList() {
  const { toasts } = ToastPrimitive.useToastManager();

  return toasts.map((toastItem) => (
    <Toast key={toastItem.id} toast={toastItem}>
      {toastItem.type === "error" && (
        <CircleAlertIcon
          className="size-icon-md shrink-0 text-danger"
          strokeWidth={1.75}
        />
      )}
      <ToastTitle />
    </Toast>
  ));
}

function Toaster() {
  return (
    <ToastPrimitive.Provider
      toastManager={toastManager}
      timeout={3000}
      limit={1}
    >
      <ToastPrimitive.Portal data-slot="toast-portal">
        <ToastViewport>
          <ToastList />
        </ToastViewport>
      </ToastPrimitive.Portal>
    </ToastPrimitive.Provider>
  );
}

export { Toaster, toast };
