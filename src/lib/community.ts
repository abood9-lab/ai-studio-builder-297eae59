import { inferLanguage } from "@/lib/artifact-parser";
import type { PublicProjectFile } from "@/lib/community.functions";
import type { WorkspaceFile } from "@/lib/types";

export function projectPublication(isPublic: boolean, description: string, now: string) {
  return {
    visibility: isPublic ? "public" : "private",
    description: description.trim().slice(0, 200),
    published_at: isPublic ? now : null,
  };
}

export function safeExternalUrl(value: string): string | null {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : null;
  } catch {
    return null;
  }
}

export function communityFiles(rows: PublicProjectFile[]): Record<string, WorkspaceFile> {
  return Object.fromEntries(
    rows.map((row) => [
      row.relative_path,
      {
        path: row.relative_path,
        content: row.content,
        language: inferLanguage(row.relative_path),
      },
    ]),
  );
}
