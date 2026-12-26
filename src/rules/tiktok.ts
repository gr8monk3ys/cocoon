import type { HostRules } from "./types";

export const TIKTOK_RULES: HostRules = {
  host: "tiktok.com",
  pages: {
    home: ["/foryou"]
  },
  rules: [
    {
      id: "tiktok.recommendList",
      label: "For You list",
      intensity: "limited",
      selector: "[data-e2e='recommend-list']",
      // Not `paths`: scrolling the feed can move the URL to the video's own.
      expectedOn: ["home"]
    },
    {
      id: "tiktok.feedItems",
      label: "Individual feed videos",
      intensity: "none",
      selector: "div[data-e2e='video-feed-item']",
      expectedOn: ["home"]
    }
  ]
};
