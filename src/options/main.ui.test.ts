// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";
import userEvent from "@testing-library/user-event";
import { screen } from "@testing-library/dom";
import { axe } from "jest-axe";
import { createChromeMock } from "../test/chromeMock";
import { DEFAULT_SETTINGS, type CocoonSettings } from "../lib/types";
import { fromAny } from "@total-typescript/shoehorn";

// Stored settings deliberately predate `feedIntensity`, `adaptive` and
// `activeScenario`, so every render also exercises the settings migration.
const LEGACY_STORED_SETTINGS = {
  profile: "adhd",
  darkMode: false,
  reduceMotion: true,
  hideAlgorithmicFeeds: true,
  enableGroundingTool: true,
  siteFeedCleanerOverrides: {}
};

let env: ReturnType<typeof createChromeMock>;

function stored(): CocoonSettings {
  return fromAny<CocoonSettings, unknown>(env.store.settings);
}

async function clickNthButton(name: string, index: number): Promise<void> {
  const button = (await screen.findAllByRole("button", { name }))[index];
  if (!button) {
    throw new Error(`No "${name}" button at index ${index}`);
  }
  await userEvent.click(button);
}

describe("options ui flows", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.restoreAllMocks();
    document.body.innerHTML = '<div id="root"></div>';
    env = createChromeMock({ store: { settings: LEGACY_STORED_SETTINGS } });
    vi.stubGlobal("chrome", env.chrome);
  });

  it("adds and removes per-site overrides", async () => {
    await import("./main");

    expect(await screen.findByText("Cocoon Settings")).toBeTruthy();

    const hostnameInput = fromAny<HTMLInputElement, unknown>(await screen.findByLabelText("Hostname"));
    await userEvent.type(hostnameInput, "reddit.com");
    await clickNthButton("Save", 1);

    expect(await screen.findByText("reddit.com")).toBeTruthy();

    await clickNthButton("Remove", 0);
    expect(await screen.findByText("No per-site overrides yet.")).toBeTruthy();
  });

  it("shows an inline error for unsupported override hostnames", async () => {
    await import("./main");
    await screen.findByText("Cocoon Settings");

    const hostnameInput = fromAny<HTMLInputElement, unknown>(await screen.findByLabelText("Hostname"));
    await userEvent.type(hostnameInput, "news.ycombinator.com");
    await clickNthButton("Save", 1);

    const alert = await screen.findByRole("alert");
    expect(alert.textContent).toContain("isn't a supported domain");

    // A valid hostname clears the error and saves.
    await userEvent.clear(hostnameInput);
    await userEvent.type(hostnameInput, "reddit.com");
    await clickNthButton("Save", 1);
    expect(screen.queryByRole("alert")).toBeNull();
    expect(await screen.findByText("reddit.com")).toBeTruthy();
  });

  it("rejects schedule rules whose start and end hour match", async () => {
    await import("./main");
    await screen.findByText("Cocoon Settings");

    const startInput = fromAny<HTMLInputElement, unknown>(await screen.findByLabelText("Schedule start hour"));
    const endInput = fromAny<HTMLInputElement, unknown>(await screen.findByLabelText("Schedule end hour"));
    await userEvent.clear(startInput);
    await userEvent.type(startInput, "9");
    await userEvent.clear(endInput);
    await userEvent.type(endInput, "9");
    await userEvent.click(await screen.findByRole("button", { name: "Add" }));

    const alert = await screen.findByRole("alert");
    expect(alert.textContent).toContain("never match");
  });

  it("does not overwrite a change made elsewhere (e.g. the popup) with stale state", async () => {
    await import("./main");
    const hostnameInput = fromAny<HTMLInputElement, unknown>(await screen.findByLabelText("Hostname"));
    await userEvent.type(hostnameInput, "reddit.com");
    await clickNthButton("Save", 1);
    await screen.findByText("reddit.com");

    // The popup writes while this page stays open.
    await chrome.storage.local.set({ settings: { ...stored(), darkMode: true } });

    await clickNthButton("Remove", 0);
    await screen.findByText("No per-site overrides yet.");
    expect(stored().siteFeedCleanerOverrides).toEqual({});
    expect(stored().darkMode).toBe(true);
  });

  it("has no obvious accessibility violations", async () => {
    await import("./main");
    await screen.findByText("Cocoon Settings");

    const result = await axe(document.body);
    expect(result.violations).toHaveLength(0);
  });
});

/**
 * The controls the suite never touched. Every one of them was rewritten to go
 * through `manualEdit` + `commitSettings`, and none of the old tests asserted
 * that anything was actually persisted or broadcast — only that the DOM moved.
 */
describe("options controls persist through the one write path", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.restoreAllMocks();
    document.body.innerHTML = '<div id="root"></div>';
    env = createChromeMock({ store: { settings: LEGACY_STORED_SETTINGS } });
    vi.stubGlobal("chrome", env.chrome);
  });

  it("feed intensity saves, derives the legacy mirror, and broadcasts", async () => {
    await import("./main");
    await screen.findByText("Cocoon Settings");

    await userEvent.selectOptions(await screen.findByLabelText("Feed intensity"), "none");

    await vi.waitFor(() => expect(stored().feedIntensity).toBe("none"));
    expect(stored().hideAlgorithmicFeeds).toBe(true);
    expect(stored().profile).toBe("custom");
    expect(env.chrome.tabs.sendMessage).toHaveBeenCalled();
  });

  it("turning the feed cleaner off clears the legacy mirror", async () => {
    await import("./main");
    await screen.findByText("Cocoon Settings");

    await userEvent.selectOptions(await screen.findByLabelText("Feed intensity"), "full");

    await vi.waitFor(() => expect(stored().feedIntensity).toBe("full"));
    expect(stored().hideAlgorithmicFeeds).toBe(false);
  });

  it("a feature toggle persists and moves the profile to custom", async () => {
    await import("./main");
    await screen.findByText("Cocoon Settings");

    await userEvent.click(await screen.findByRole("checkbox", { name: "Dark mode" }));

    await vi.waitFor(() => expect(stored().darkMode).toBe(true));
    expect(stored().profile).toBe("custom");
  });

  it("an adaptive toggle persists without flattening the rest of adaptive", async () => {
    await import("./main");
    await screen.findByText("Cocoon Settings");

    await userEvent.click(await screen.findByRole("checkbox", { name: "Enable adaptive suggestions" }));

    await vi.waitFor(() => expect(stored().adaptive.enabled).toBe(true));
    expect(stored().adaptive.domainRules).toEqual({});
    expect(stored().adaptive.scheduleRules).toEqual([]);
  });

  it("choosing a preset applies that profile rather than custom", async () => {
    await import("./main");
    await screen.findByText("Cocoon Settings");

    await userEvent.selectOptions(await screen.findByLabelText("Profile"), "autism");

    await vi.waitFor(() => expect(stored().profile).toBe("autism"));
    expect(stored().feedIntensity).toBe("none");
  });

  it("a scenario button records an active scenario with an expiry", async () => {
    await import("./main");
    await screen.findByText("Cocoon Settings");

    await userEvent.click(await screen.findByRole("button", { name: "Focus session" }));

    await vi.waitFor(() => expect(stored().activeScenario).not.toBeNull());
    expect(stored().activeScenario?.type).toBe("focus_session");
    expect(stored().activeScenario?.expiresAt).toBeTypeOf("number");
    expect(stored().activeScenario?.previous?.profile).toBe("adhd");
  });

  it("resets every stored value, after asking once", async () => {
    env.store.bannerState = { "www.reddit.com": { filteredShownAt: 1 } };
    env.store.settings = { ...LEGACY_STORED_SETTINGS, darkMode: true, siteFeedCleanerOverrides: { "x.com": false } };
    await import("./main");
    await screen.findByText("Cocoon Settings");

    await userEvent.click(await screen.findByRole("button", { name: "Reset Cocoon" }));
    expect(stored().darkMode).toBe(true);
    await userEvent.click(await screen.findByRole("button", { name: "Keep my settings" }));
    expect(stored().darkMode).toBe(true);

    await userEvent.click(await screen.findByRole("button", { name: "Reset Cocoon" }));
    await userEvent.click(await screen.findByRole("button", { name: "Yes, reset everything" }));

    await vi.waitFor(() => expect(env.store.settings).toEqual(DEFAULT_SETTINGS));
    expect(env.store.bannerState).toBeUndefined();
    expect(env.chrome.tabs.sendMessage).toHaveBeenCalled();
  });

  it("removing a domain rule moves the profile to custom, like every other manual edit", async () => {
    // The deliberate behaviour change: this call site and removeScheduleRule
    // were the two of fourteen that did not stamp custom.
    await import("./main");
    await screen.findByText("Cocoon Settings");

    await userEvent.type(await screen.findByLabelText("Domain rule hostname"), "reddit.com");
    await clickNthButton("Save", 0);
    await vi.waitFor(() => expect(stored().adaptive.domainRules).toEqual({ "reddit.com": "adhd" }));

    await userEvent.selectOptions(await screen.findByLabelText("Profile"), "anxiety");
    await vi.waitFor(() => expect(stored().profile).toBe("anxiety"));

    await clickNthButton("Remove", 0);

    await vi.waitFor(() => expect(stored().adaptive.domainRules).toEqual({}));
    expect(stored().profile).toBe("custom");
  });
});
