"use client";

import { useState } from "react";
import { Icon } from "../Icon";

const FEATURES = ["Feature 1", "Feature 2", "Feature 3", "Feature 4"];
const STAGES = ["Built", "Tested", "Approved"];
const ACTIONS = ["Build it", "Test it", "Get approval"];

/** One feature at a time: the next one stays locked until the client approves this one. */
export function FeatureLoop() {
  const [done, setDone] = useState(4);
  const now = Math.floor(done / 3), stage = done % 3;
  const finished = done === FEATURES.length * 3;
  return (
    <div className="sheet sheet-dark">
      <p className="sheet-name">One feature at a time</p>
      <ol className="loop">
        {FEATURES.map((name, i) => {
          const steps = Math.min(3, Math.max(0, done - i * 3));
          return (
            <li key={name} data-state={i < now ? "done" : i === now ? "now" : "locked"}>
              <strong>{name}</strong>
              <span className="pips" aria-hidden="true">{STAGES.map((s, k) => <i key={s} data-on={k < steps || undefined} />)}</span>
              <span className="loop-state">{steps ? STAGES[steps - 1] : i === now ? "Next" : "Waiting"}</span>
            </li>
          );
        })}
      </ol>
      <div className="demo-foot">
        <button type="button" className="mini" onClick={() => setDone(finished ? 0 : done + 1)}>
          <Icon name={finished ? "up" : stage === 2 ? "check" : "plus"} />{finished ? "Start again" : ACTIONS[stage]}
        </button>
        <span className="demo-note" aria-live="polite">
          {finished ? "Every feature approved. Ready to ship." : now < FEATURES.length - 1 ? `${FEATURES[now + 1]} waits until ${FEATURES[now]} is approved.` : `${FEATURES[now]} is the last one.`}
        </span>
      </div>
    </div>
  );
}
