import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import timing from "./vo-timing.json";

/** Subtitles driven by vo-timing.json: one sentence per shot, 2-3 words per beat,
 *  chunks balanced by letter count, current word in yellow. */

type Segment = (typeof timing.segments)[number];

/** Split a sentence into 2-3 word chunks with roughly equal total letters. */
const chunkWords = (words: string[]): string[][] => {
  const n = words.length;
  if (n <= 3) return [words];
  // smallest chunk count that keeps every chunk at 3 words or fewer
  const k = Math.ceil(n / 3);
  const letters = words.map((w) => w.replace(/[^a-zA-ZÀ-ÿ]/g, "").length || 1);
  const total = letters.reduce((a, b) => a + b, 0);
  const target = total / k;
  const chunks: string[][] = [];
  let idx = 0;
  for (let c = 0; c < k; c++) {
    const remainingChunks = k - c;
    const minTake = 2;
    const maxTake = Math.min(3, n - idx - (remainingChunks - 1) * 2);
    let best = minTake, bestErr = Infinity;
    let acc = 0;
    for (let take = minTake; take <= maxTake; take++) {
      acc += letters[idx + take - 1] ?? 0;
      const err = Math.abs(acc - target);
      if (err < bestErr) { bestErr = err; best = take; }
    }
    chunks.push(words.slice(idx, idx + best));
    idx += best;
  }
  while (idx < n) chunks[chunks.length - 1].push(words[idx++]);
  return chunks;
};

const CHUNKS: Record<number, string[][]> = {};
for (const s of timing.segments) CHUNKS[s.shot] = chunkWords(s.text.split(/\s+/));

const OUTLINE = "0 0 3px #000, 2px 2px 0 #000, -2px 2px 0 #000, 2px -2px 0 #000, -2px -2px 0 #000, 0 3px 0 #000, 0 -3px 0 #000, 3px 0 0 #000, -3px 0 0 #000, 5px 6px 8px rgba(0,0,0,.75)";

export const Subtitles: React.FC = () => {
  const frame = useCurrentFrame();
  const seg: Segment | undefined = timing.segments.find(
    (s) => frame >= s.speechStartFrame && frame < s.speechEndFrame
  );
  if (!seg) return null;

  const words = seg.text.split(/\s+/);
  const lengths = words.map((w) => w.replace(/[^a-zA-ZÀ-ÿ]/g, "").length || 1);
  const total = lengths.reduce((a, b) => a + b, 0);
  const p = Math.max(0, Math.min(1, (frame - seg.speechStartFrame) / Math.max(1, seg.speechEndFrame - seg.speechStartFrame)));
  let acc = 0, active = words.length - 1;
  for (let i = 0; i < lengths.length; i++) {
    acc += lengths[i] / total;
    if (p < acc) { active = i; break; }
  }
  const chunks = CHUNKS[seg.shot];
  let from = 0;
  let shown = chunks[chunks.length - 1];
  for (const c of chunks) {
    if (active >= from && active < from + c.length) { shown = c; break; }
    from += c.length;
  }

  return (
    <AbsoluteFill style={{ pointerEvents: "none", justifyContent: "flex-end", alignItems: "center", paddingBottom: "9%" }}>
      <div style={{
        maxWidth: "86%", textAlign: "center", fontFamily: '"Arial Black", Impact, sans-serif',
        fontSize: 62, fontWeight: 900, lineHeight: 1.12, letterSpacing: -1,
        display: "-webkit-box", WebkitBoxOrient: "vertical", WebkitLineClamp: 2, overflow: "hidden",
        textShadow: OUTLINE, WebkitTextStroke: "3px #000",
      }}>
        {shown.map((word, i) => {
          const isActive = from + i === active;
          return <span key={`${seg.shot}-${from + i}`} style={{ color: isActive ? "#ffd428" : "#ffffff", WebkitTextStroke: isActive ? "3px #000" : "3px #000" }}>
            {word}{i < shown.length - 1 ? " " : ""}
          </span>;
        })}
      </div>
    </AbsoluteFill>
  );
};
