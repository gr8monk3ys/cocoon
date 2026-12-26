import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// The public site in docs/, served by GitHub Pages at one address. Change it here and in docs/ together.
const SITE = "https://cocoon.lscaturchio.xyz";
const read = (path: string) => readFileSync(new URL(`../docs/${path}`, import.meta.url), "utf8");
const pages = { "/": read("index.html"), "/privacy/": read("privacy/index.html"), "/support/": read("support/index.html") };
const robots = read("robots.txt");

const meta = (html: string, key: string) =>
  html.match(new RegExp(`<meta (?:name|property)="${key}" content="([^"]*)"`))?.[1];

describe("the public site, as search and AI answer engines read it", () => {
  it("gives every page one canonical address, a description and a sharing card", () => {
    for (const [path, html] of Object.entries(pages)) {
      expect(html, path).toContain(`<link rel="canonical" href="${SITE}${path}" />`);
      expect(meta(html, "description")?.length, path).toBeGreaterThan(70);
      expect(meta(html, "og:url"), path).toBe(`${SITE}${path}`);
      expect(meta(html, "og:image"), path).toBe(`${SITE}/assets/og.png`);
      expect(meta(html, "twitter:card"), path).toBe("summary_large_image");
    }
  });

  it("lists the pages in a sitemap that robots.txt names", () => {
    expect(robots).toContain(`Sitemap: ${SITE}/sitemap.xml`);
    for (const path of Object.keys(pages)) expect(read("sitemap.xml")).toContain(`<loc>${SITE}${path}</loc>`);
  });

  it("lets search and AI answer bots in by name", () => {
    for (const bot of ["*", "OAI-SearchBot", "ChatGPT-User", "GPTBot", "Claude-SearchBot", "Claude-User", "ClaudeBot", "PerplexityBot", "Perplexity-User", "Google-Extended", "Bingbot"]) {
      const group = robots.split("\n\n").find((g) => g.split("\n").includes(`User-agent: ${bot}`));
      expect(group, `robots.txt has no group for ${bot}`).toContain("Allow: /");
    }
  });

  it("describes the extension and its maker in JSON-LD and llms.txt", () => {
    const json = pages["/"].match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1] ?? "{}";
    const graph = (JSON.parse(json) as { "@graph": Array<Record<string, unknown>> })["@graph"];
    const app = graph.find((node) => node["@type"] === "SoftwareApplication");
    expect(app?.operatingSystem).toBe("Chrome");
    expect(app?.creator).toEqual({ "@id": "https://lscaturchio.xyz/#person" });
    expect(graph.find((node) => node["@type"] === "Person")?.["@id"]).toBe("https://lscaturchio.xyz/#person");
    expect(pages["/"]).toContain('href="https://lscaturchio.xyz"');
    const llms = read("llms.txt");
    expect(llms.startsWith("# Cocoon\n")).toBe(true);
    expect(llms).toContain("Made by Lorenzo Scaturchio (https://lscaturchio.xyz)");
  });
  it("makes the disclosures the Chrome Web Store asks of a privacy policy", () => {
    const text = pages["/privacy/"].replace(/\s+/g, " ");
    expect(text).toContain("Chrome Web Store User Data Policy, including the Limited Use requirements");
    // The two kinds of data src/lib/store.ts keeps, and how to erase them.
    expect(text).toContain("your settings:");
    expect(text).toContain("notice history:");
    expect(text).toContain("Reset Cocoon");
  });
});
