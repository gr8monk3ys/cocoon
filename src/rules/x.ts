import type { HostRules } from "./types";

export const X_RULES: HostRules = {
  host: "x.com",
  aliases: ["twitter.com"],
  pages: {
    home: ["/home"],
    explore: ["/explore"]
  },
  rules: [
    {
      id: "x.homeTimeline",
      label: "Home timeline",
      intensity: "limited",
      selector: "[aria-label='Timeline: Your Home Timeline']",
      // Not `paths`: the home timeline stays rendered behind a photo opened from it.
      expectedOn: ["home"]
    },
    {
      id: "x.primaryColumn",
      label: "Home and Explore columns",
      intensity: "none",
      selector: "[data-testid='primaryColumn'] [role='region']",
      // An opened post and a profile are regions in the primary column too.
      paths: ["home", "explore"]
    }
  ]
};
