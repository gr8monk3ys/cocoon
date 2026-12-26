import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import manifest from "../../public/manifest.json";
import { SOCIAL_HOSTS } from "./pagePlan";

function permissionHostToDomain(hostPermission: string): string {
  return hostPermission.replace("https://*.", "").replace("/*", "");
}

describe("domain consistency", () => {
  it("keeps manifest host permissions aligned with supported feed cleaner hosts", () => {
    const manifestHosts = (manifest.host_permissions ?? []).map(permissionHostToDomain).sort();
    const ruleHosts = [...SOCIAL_HOSTS].sort();

    expect(manifestHosts).toEqual(ruleHosts);
  });
  it("keeps the store listing's version and summary equal to the manifest", () => {
    const listing = readFileSync(new URL("../../docs/STORE_LISTING.md", import.meta.url), "utf8");
    expect(listing).toContain(`**Version:** ${manifest.version} `);
    expect(listing).toContain(`> ${manifest.description}`);
    expect(manifest.description.length).toBeLessThanOrEqual(132);
  });
});
