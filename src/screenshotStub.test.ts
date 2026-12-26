// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { screen } from "@testing-library/dom";
import { beforeEach, expect, it, vi } from "vitest";

const stub = readFileSync("scripts/screenshot-stub.js", "utf8");

beforeEach(() => {
  vi.resetModules();
  document.body.innerHTML = '<div id="root"></div>';
  new Function(stub)();
});

it("renders the popup for its store screenshot", async () => {
  await import("./popup/main");
  expect(await screen.findByText("Site: x.com")).toBeTruthy();
});

it("renders the options page for its store screenshot", async () => {
  await import("./options/main");
  expect(await screen.findByText("Cocoon Settings")).toBeTruthy();
});
