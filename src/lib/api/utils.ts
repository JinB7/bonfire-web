import { ApiError } from "@/lib/api/types";

export const isUnauthorized = (error: unknown) =>
  error instanceof ApiError && error.status === 401;
