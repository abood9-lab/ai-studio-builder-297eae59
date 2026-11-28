import { describe, expect, it } from "vitest";
import { projectPublication, safeExternalUrl } from "@/lib/community";

describe("community privacy", () => {
  it("publishes only with an explicit public choice and records the publication time", () => {
    expect(projectPublication(true, "  Portfolio  ", "2026-11-28T18:00:00.000Z")).toEqual({
      visibility: "public",
      description: "Portfolio",
      published_at: "2026-11-28T18:00:00.000Z",
    });
  });

  it("removes the publication date when a project becomes private", () => {
    expect(projectPublication(false, "Portfolio", "2026-11-28T18:00:00.000Z")).toEqual({
      visibility: "private",
      description: "Portfolio",
      published_at: null,
    });
  });

  it("allows only web links on public profiles", () => {
    expect(safeExternalUrl("https://example.com/work")).toBe("https://example.com/work");
    expect(safeExternalUrl("javascript:alert(1)")).toBeNull();
  });
});
