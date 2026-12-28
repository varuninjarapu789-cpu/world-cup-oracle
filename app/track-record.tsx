/* =============================================================================
   Track record: predictions published before kick-off, whether the percentages
   come true, and how the model compares with bookmakers. Built as plain HTML.
============================================================================= */
import { wasRight, type Published } from "@/lib/predictions";
import { MODEL } from "@/lib/model";
import { TRACK_RECORD } from "@/lib/track-record";

const pct = (n: number) => `${Math.round(n * 100)}%`;
const day = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
const heading = "font-display text-lg font-bold tracking-tight text-ink";
const body = "max-w-[62ch] text-[0.85rem] leading-relaxed text-muted";
const th = "border-b border-line py-2 pr-4 text-left font-normal text-muted";
const td = "border-b border-line/60 py-2 pr-4 tabular-nums";

export function TrackRecord({ published }: { published: Published[] }) {
  return (
    <section
      id="track-record"
      className="mx-auto w-full max-w-[1500px] scroll-mt-4 border-t border-line/80 px-6 py-10 sm:px-10"
    >
      <h2 className="mb-6 text-[0.75rem] font-semibold uppercase tracking-[0.1em] text-ink">Track record</h2>
      <div className="grid gap-x-16 gap-y-14 lg:grid-cols-2">
        <Cups />
        <Bookmakers />
        <Calibration />
        <Influence />
      </div>
      <HowItWorks />
      <Upcoming published={published} />
    </section>
  );
}

// One labeled bar. The highlighted one is this model; the rest are for comparison.
function Bar({ label, share, value, main }: { label: string; share: number; value: string; main?: boolean }) {
  return (
    <li className="grid grid-cols-[8rem_1fr] items-center gap-2 sm:grid-cols-[9.5rem_1fr] text-[0.8rem]">
      <span className={main ? "font-semibold text-ink" : "text-muted"}>{label}</span>
      <span className="flex items-center gap-2">
        <span
          aria-hidden
          className={`block h-3.5 rounded-r ${main ? "bg-copper" : "bg-faint/60"}`}
          style={{ width: `calc((100% - 5rem) * ${share})` }}
        />
        <span className={`whitespace-nowrap tabular-nums ${main ? "font-semibold text-ink" : "text-muted"}`}>{value}</span>
      </span>
    </li>
  );
}

function Cups() {
  const { cups } = TRACK_RECORD;
  const total = (k: "matches" | "learned" | "rules" | "simple") => cups.reduce((s, c) => s + c[k], 0);
  return (
    <div className="flex flex-col gap-4">
      <h3 className={heading}>
        Learning from data beat hand-written rules in all three World Cups
      </h3>
      <p className={body}>
        Matches called right, using only results from before each one. Overall: {total("learned")} of {total("matches")}{" "}
        for machine learning, {total("rules")} for the rules and {total("simple")} for simply picking the team with the
        better record.
      </p>
      {cups.map((c) => (
        <div key={c.year} className="flex flex-col gap-2">
          <h4 className="text-[0.8rem] font-semibold text-ink">
            {c.year} <span className="font-normal text-muted">({c.matches} matches)</span>
          </h4>
          <ul className="flex flex-col gap-1.5">
            <Bar main label="Machine learning" share={c.learned / c.matches} value={`${c.learned} (${pct(c.learned / c.matches)})`} />
            <Bar label="Rules" share={c.rules / c.matches} value={`${c.rules} (${pct(c.rules / c.matches)})`} />
            <Bar label="Better record" share={c.simple / c.matches} value={`${c.simple} (${pct(c.simple / c.matches)})`} />
          </ul>
        </div>
      ))}
    </div>
  );
}

const INPUTS: Record<string, string> = {
  rating: "Team rating",
  home: "Home advantage",
  form: "Recent form",
  headToHead: "Past meetings",
};

function Influence() {
  const items = TRACK_RECORD.influence.toSorted((a, b) => b.share - a.share);
  const top = items[0].share;
  return (
    <div className="flex flex-col gap-4">
      <h3 className={heading}>{INPUTS[items[0].name]} matters most</h3>
      <p className={body}>
        How much each input typically moves the odds, as a share of the total. The model worked this out from{" "}
        {MODEL.matches.toLocaleString("en-US")} matches. Nobody set it by hand.
      </p>
      <ul className="flex flex-col gap-3">
        {items.map((f, i) => (
          <Bar key={f.name} main={i === 0} label={INPUTS[f.name]} share={f.share / top} value={pct(f.share)} />
        ))}
      </ul>
    </div>
  );
}

const STEPS = [
  { title: "Every result", text: "50,000 matches since 1872" },
  { title: "Rate each team", text: "Beating strong teams earns more points" },
  { title: "Compare the two", text: "Rating, home, form, past meetings" },
  { title: "Apply what it learned", text: "Weights learned from past matches" },
  { title: "Odds", text: "Home win, draw, away win" },
];

function HowItWorks() {
  return (
    <div className="mt-14 flex flex-col gap-4">
      <h3 className={heading}>From past results to a prediction</h3>
      <ol className="flex flex-col lg:flex-row">
        {STEPS.map((s, i) => (
          <li key={s.title} className="flex flex-col items-center lg:flex-1 lg:flex-row">
            <div
              className={`flex w-full flex-col gap-1 self-stretch border px-4 py-4 ${
                i === STEPS.length - 1 ? "border-copper bg-copper/10" : "border-line"
              }`}
            >
              <span className="text-[0.85rem] font-semibold text-ink">{s.title}</span>
              <span className="text-[0.75rem] leading-snug text-muted">{s.text}</span>
            </div>
            {i < STEPS.length - 1 && (
              <svg viewBox="0 0 24 24" aria-hidden className="size-6 shrink-0 rotate-90 stroke-copper lg:rotate-0" fill="none" strokeWidth={2}>
                <path d="M3 12h17M14 6l6 6-6 6" />
              </svg>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}

function Calibration() {
  const { calibration, calibrationMatches } = TRACK_RECORD;
  const seventies = calibration[7];
  const x = (v: number) => 44 + v * 340;
  const y = (v: number) => 356 - v * 340;
  const ticks = [0, 0.25, 0.5, 0.75, 1];
  return (
    <div className="flex flex-col gap-4">
      <h3 className={heading}>
        When it says {pct(seventies.said)}, it happens about {pct(seventies.happened)} of the time
      </h3>
      <p className={body}>
        Each dot is a group of predictions. On the line, the percentage came true exactly as often as the model said.
        Tested on {calibrationMatches.toLocaleString("en-US")} matches since 2018, using a model trained only on earlier
        ones.
      </p>
      <svg
        viewBox="0 0 400 400"
        role="img"
        aria-label="Chart comparing what the model said with what happened. Every group of predictions sits close to the line of perfect accuracy. The table below has the numbers."
        className="w-full max-w-[440px]"
      >
        {ticks.map((t) => (
          <g key={t}>
            <line x1={x(0)} x2={x(1)} y1={y(t)} y2={y(t)} className="stroke-line/60" strokeWidth={1} />
            <text x={36} y={y(t) + 4} textAnchor="end" className="fill-muted" fontSize={11}>{pct(t)}</text>
            <text x={x(t)} y={374} textAnchor={t === 1 ? "end" : "middle"} className="fill-muted" fontSize={11}>{pct(t)}</text>
          </g>
        ))}
        <line x1={x(0)} y1={y(0)} x2={x(1)} y2={y(1)} className="stroke-faint" strokeWidth={1.5} strokeDasharray="4 4" />
        <text x={x(0.02)} y={y(1) + 16} className="fill-muted" fontSize={12}>What happened</text>
        <text x={x(1)} y={394} textAnchor="end" className="fill-muted" fontSize={12}>What the model said</text>
        {calibration.map((g) => (
          <g key={g.said} className="group">
            <title>{`Said ${pct(g.said)}, happened ${pct(g.happened)} (${g.count.toLocaleString("en-US")} predictions)`}</title>
            <circle cx={x(g.said)} cy={y(g.happened)} r={15} fill="transparent" />
            <circle
              cx={x(g.said)}
              cy={y(g.happened)}
              r={5.5}
              strokeWidth={2}
              className="fill-copper stroke-canvas group-hover:fill-ink"
            />
          </g>
        ))}
      </svg>
      <details className="text-[0.8rem] text-muted">
        <summary className="cursor-pointer hover:text-ink">Show the numbers</summary>
        <table className="mt-3 w-full max-w-[440px]">
          <thead>
            <tr>
              <th className={th}>Said</th>
              <th className={th}>Happened</th>
              <th className={th}>Predictions</th>
            </tr>
          </thead>
          <tbody>
            {calibration.map((g) => (
              <tr key={g.said}>
                <td className={td}>{(g.said * 100).toFixed(1)}%</td>
                <td className={td}>{(g.happened * 100).toFixed(1)}%</td>
                <td className={td}>{g.count.toLocaleString("en-US")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}

function Bookmakers() {
  const { all, group, knockout } = TRACK_RECORD.bookmakers;
  const rows = [
    { label: "All matches", t: all },
    { label: "Group stage", t: group },
    { label: "Knockouts", t: knockout },
  ];
  return (
    <div className="flex flex-col gap-4">
      <h3 className={heading}>
        Close to the bookmakers: {all.modelRight} right against {all.bookRight}
      </h3>
      <p className={body}>
        Bookmakers are the hardest test, because their odds include injuries, team news and what thousands of people are
        betting. This compares both on all {all.matches} matches of the 2026 World Cup.
      </p>
      {rows.map(({ label, t }) => (
        <div key={label} className="flex flex-col gap-2">
          <h4 className="text-[0.8rem] font-semibold text-ink">
            {label} <span className="font-normal text-muted">({t.matches} matches)</span>
          </h4>
          <ul className="flex flex-col gap-1.5">
            <Bar main label="This model" share={t.modelRight / t.matches} value={`${t.modelRight} (${pct(t.modelRight / t.matches)})`} />
            <Bar label="Bookmakers" share={t.bookRight / t.matches} value={`${t.bookRight} (${pct(t.bookRight / t.matches)})`} />
          </ul>
        </div>
      ))}
      <p className={body}>
        Bookmakers&apos; percentages were also more accurate overall: their error was {all.bookError.toFixed(3)} against{" "}
        {all.modelError.toFixed(3)}, where lower is better. The model&apos;s lead in the knockouts is over only{" "}
        {knockout.matches} matches, so it could be luck.
      </p>
    </div>
  );
}

function Upcoming({ published }: { published: Published[] }) {
  const played = published.filter((p) => p.score);
  const right = played.filter((p) => wasRight(p)).length;
  const next = published.filter((p) => !p.score);
  return (
    <div className="mt-14 flex flex-col gap-4">
      <h3 className={heading}>Predictions made before kick-off</h3>
      <p className={body}>
        {played.length > 0
          ? `So far: ${right} of ${played.length} right. `
          : `Nothing to score yet. The first matches are on ${next.length ? day(next[0].date) : "a date to be confirmed"}. `}
        Odds update until the day before each match, then they&apos;re locked. Every change is recorded{" "}
        <a
          href="https://github.com/varuninjarapu789-cpu/world-cup-oracle/commits/main/data/predictions.csv"
          className="text-copper underline underline-offset-4"
        >
          publicly on GitHub
        </a>
        , so nobody can edit a prediction afterward without it showing.
        {next.length > 0 && ` Last checked ${day(next.map((p) => p.updated).sort()[0])}.`}
      </p>
      <Timeline />
      {next.length > 0 && <PredictionList rows={next} />}
      {played.length > 0 && (
        <>
          <h4 className="mt-4 text-[0.85rem] font-semibold text-ink">Results</h4>
          <PredictionList rows={played.toReversed()} />
        </>
      )}
    </div>
  );
}

const TIMELINE = [
  { title: "Now", text: "Odds published" },
  { title: "Every night", text: "Odds updated with new results" },
  { title: "Day before", text: "Odds locked" },
  { title: "After the match", text: "Scored right or wrong" },
];

function Timeline() {
  return (
    <ol className="my-2 grid max-w-[900px] gap-y-5 sm:grid-cols-4">
      {TIMELINE.map((t, i) => (
        <li key={t.title} className="relative pl-6 sm:pl-0 sm:pt-6">
          {i < TIMELINE.length - 1 && (
            <span aria-hidden className="absolute left-[5px] top-3 h-[calc(100%+1.25rem)] w-px bg-line sm:left-3 sm:top-[5px] sm:h-px sm:w-full" />
          )}
          <span
            aria-hidden
            className={`absolute left-0 top-1.5 size-[11px] rounded-full border-2 border-copper sm:top-0 ${i === 2 ? "bg-copper" : "bg-canvas"}`}
          />
          <span className="block text-[0.8rem] font-semibold text-ink">{t.title}</span>
          <span className="block pr-4 text-[0.75rem] text-muted">{t.text}</span>
        </li>
      ))}
    </ol>
  );
}

const OUTCOMES = [
  { key: "win", label: "Home win", fill: "bg-copper" },
  { key: "draw", label: "Draw", fill: "bg-faint" },
  { key: "loss", label: "Away win", fill: "bg-plum" },
] as const;

function PredictionList({ rows }: { rows: Published[] }) {
  return (
    <>
      <ul className="flex flex-wrap gap-x-5 gap-y-1 text-[0.75rem] text-muted">
        {OUTCOMES.map((o) => (
          <li key={o.key} className="flex items-center gap-2">
            <span aria-hidden className={`block size-2.5 ${o.fill}`} />
            {o.label}
          </li>
        ))}
      </ul>
      <ul className="grid gap-x-12 gap-y-6 md:grid-cols-2 xl:grid-cols-3">
        {rows.map((p) => {
          const top = Math.max(p.win, p.draw, p.loss);
          const tone = (v: number) => (v === top ? "font-bold text-ink" : "text-muted");
          return (
            <li key={`${p.date}${p.home}`} className="flex flex-col gap-1.5">
              <span className="text-[0.72rem] text-muted">
                {day(p.date)}
                {p.neutral && " · neutral ground"}
                {p.score && ` · ${p.score}, ${wasRight(p) ? "right" : "wrong"}`}
              </span>
              <span className="flex justify-between gap-4 text-[0.85rem] text-ink">
                <span>{p.home}</span>
                <span className="text-right">{p.away}</span>
              </span>
              <span aria-hidden className="flex h-3.5 gap-[2px]">
                {OUTCOMES.map((o) => (
                  <span key={o.key} className={`block ${o.fill}`} style={{ width: `${p[o.key] * 100}%` }} />
                ))}
              </span>
              <span className="flex justify-between text-[0.75rem] tabular-nums">
                <span className={tone(p.win)}>{pct(p.win)}</span>
                <span className={tone(p.draw)}>Draw {pct(p.draw)}</span>
                <span className={tone(p.loss)}>{pct(p.loss)}</span>
              </span>
            </li>
          );
        })}
      </ul>
    </>
  );
}
