import { apiRequest } from "@/lib/api/client";
import type { TagAxis } from "@/features/tag/types/tag";

export const getTags = () => apiRequest<TagAxis[]>({ url: "/tags" });
