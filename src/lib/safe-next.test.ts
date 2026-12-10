import { expect, it } from "vitest";
import { safeNext } from "./safe-next";

it("only allows same-site paths after login", () => {
  expect(safeNext("/inventory/abc-123")).toBe("/inventory/abc-123");
  expect(safeNext("/reset-password")).toBe("/reset-password");
  for (const bad of ["//evil.com", "https://evil.com", "/\\evil.com", "javascript:alert(1)", "", null, undefined]) {
    expect(safeNext(bad)).toBe("/dashboard");
  }
});
