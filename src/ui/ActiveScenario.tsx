import React from "react";
import type { CocoonSettings } from "../lib/types";
import { SCENARIOS } from "./scenarios";

/** Which scenario is on, until when, and the way out before the timer. */
export function ActiveScenarioNote({ settings, onEnd }: { settings: CocoonSettings; onEnd: () => void }): React.JSX.Element | null {
  const scenario = settings.activeScenario;
  if (!scenario) {
    return null;
  }

  const label = SCENARIOS.find(({ value }) => value === scenario.type)?.label;
  const until = scenario.expiresAt
    ? ` until ${new Date(scenario.expiresAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}`
    : "";

  return (
    <div className="suggestion" role="status">
      <span>{`${label} is on${until}. Your own settings come back when it ends.`}</span>
      <button type="button" className="btn btn-block" style={{ margin: "6px 0 0" }} onClick={onEnd}>
        End now
      </button>
    </div>
  );
}
