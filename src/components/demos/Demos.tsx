"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "../Icon";

const ROWS = ["A", "B", "C", "D", "E"];
const PER_ROW = 8;
const TOTAL = ROWS.length * PER_ROW;

/** Reserve seats while other sample players take theirs. */
export function Seats() {
  const root = useRef<HTMLDivElement>(null);
  const [mine, setMine] = useState<number[]>([]);
  const [taken, setTaken] = useState([3, 4, 9, 12, 18, 21, 22, 30, 37]);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.4 });
    if (root.current) io.observe(root.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!visible || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => {
      setTaken((t) => {
        // One player joins, and once the room is busy the earliest one leaves.
        const free = Array.from({ length: TOTAL }, (_, i) => i).filter((i) => !t.includes(i) && !mine.includes(i));
        if (!free.length) return t;
        const next = [...t, free[Math.floor(Math.random() * free.length)]];
        return next.length > 18 ? next.slice(1) : next;
      });
    }, 1600);
    return () => clearInterval(id);
  }, [visible, mine]);

  const toggle = (i: number) => setMine((m) => (m.includes(i) ? m.filter((x) => x !== i) : [...m, i]));
  const left = TOTAL - taken.length - mine.length;

  return (
    <div className="demo" ref={root}>
      <div className="demo-bar"><strong>Pick your seats</strong><span>{left} left</span></div>
      <div className="seats">
        {Array.from({ length: TOTAL }, (_, i) => {
          const id = `${ROWS[Math.floor(i / PER_ROW)]}${(i % PER_ROW) + 1}`;
          const gone = taken.includes(i);
          return (
            <button key={id} type="button" className="seat" disabled={gone} aria-pressed={mine.includes(i)} aria-label={`Seat ${id}${gone ? ", taken" : ""}`} onClick={() => toggle(i)}>
              {id}
            </button>
          );
        })}
      </div>
      <p className="demo-note" aria-live="polite">
        {mine.length ? `You are holding ${mine.length} ${mine.length === 1 ? "seat" : "seats"}.` : "Dark seats are being taken by other players."}
      </p>
    </div>
  );
}

const START = [
  { id: 1, what: "Rent", who: "Sara", sum: -420 },
  { id: 2, what: "Client payment", who: "Bilal", sum: 1300 },
  { id: 3, what: "Internet", who: "Sara", sum: -35 },
];
const MORE = [
  { what: "Groceries", sum: -64 },
  { what: "Refund", sum: 28 },
  { what: "Electricity", sum: -90 },
];
const money = (n: number) => `${n < 0 ? "−" : "+"}$${Math.abs(n).toLocaleString("en-US")}`;

/** Switch roles to see what each one may change. */
export function Ledger() {
  const [role, setRole] = useState<"Editor" | "Viewer">("Editor");
  const [rows, setRows] = useState(START);
  const canEdit = role === "Editor";
  const total = rows.reduce((s, r) => s + r.sum, 0);
  const add = () =>
    setRows((r) => {
      const id = r[r.length - 1].id + 1;
      return [...r, { id, who: "You", ...MORE[id % MORE.length] }].slice(-5);
    });

  return (
    <div className="demo">
      <div className="demo-bar">
        <strong>Shared account</strong>
        <div className="switch" role="group" aria-label="Your role">
          {(["Editor", "Viewer"] as const).map((r) => (
            <button key={r} type="button" aria-pressed={role === r} onClick={() => setRole(r)}><Icon name={r === "Editor" ? "edit" : "eye"} />{r}</button>
          ))}
        </div>
      </div>
      <p className="ledger-total" aria-live="polite">{money(total)}</p>
      <ul className="ledger">
        {rows.map((r) => (
          <li key={r.id}>
            <span>{r.what}</span><span className="muted">{r.who}</span><span className="num">{money(r.sum)}</span>
            <button type="button" disabled={!canEdit || rows.length < 2} aria-label={`Delete ${r.what}`} onClick={() => setRows((x) => x.filter((y) => y.id !== r.id))}>
              <Icon name="close" />
            </button>
          </li>
        ))}
      </ul>
      <div className="demo-foot">
        <button type="button" className="mini" disabled={!canEdit} onClick={add}><Icon name="plus" />Add entry</button>
        <span className="demo-note">{canEdit ? "Editors can add and delete." : "Viewers can only read."}</span>
      </div>
    </div>
  );
}

const LANES = ["To do", "Doing", "Done"];

/** Select a task to move it along the board. */
export function Board() {
  const [tasks, setTasks] = useState([
    { name: "Draft proposal", lane: 0 },
    { name: "Book venue", lane: 0 },
    { name: "Fix login bug", lane: 1 },
    { name: "Plan sprint", lane: 1 },
    { name: "Pay invoice", lane: 2 },
  ]);
  const done = tasks.filter((t) => t.lane === 2).length;
  return (
    <div className="demo">
      <div className="demo-bar"><strong>This week</strong><span aria-live="polite">{done} of {tasks.length} done</span></div>
      <div className="board">
        {LANES.map((lane, l) => (
          <div key={lane} className="lane">
            <p>{lane}</p>
            {tasks.map((t, i) => t.lane === l && (
              <button key={t.name} type="button" className="task" data-done={l === 2 || undefined}
                aria-label={`${t.name}, ${lane}. Move to ${LANES[(l + 1) % 3]}`}
                onClick={() => setTasks((all) => all.map((x, n) => (n === i ? { ...x, lane: (l + 1) % 3 } : x)))}>
                {t.name}
              </button>
            ))}
          </div>
        ))}
      </div>
      <p className="demo-note">Select a task to move it to the next stage.</p>
    </div>
  );
}
