// The daily plan over many days, and the bots that set the star thresholds (PRD → One daily for everyone, Stars).
// Run from the repository root after any change to catalog.json or filters.json:
//   node --import tsx src/games/shabda-sagara/kosha/build/sim_daily.mts [days=730] [botDays=200]
// Prints JSON: the rules kept, the gaps between showings (days) per class (lore apart from the other meaning cards), the
// share of days with a filter card, lore cards per day, the closest two related cards come (days: one near-duplicate `group`
// of the catalogue, a filter card in its base's; without groups, banks that share more than MAX_OVERLAP), lore pairs apart,
// the cards without a first-year word per day, the bots' star histograms with the current STAR_POINTS, and per level the
// thresholds closest to the current ones that keep the bands of PRD 26 (with a margin). Nothing is written.
import { type Level, type Rng, createRng, dailySeed } from '@sdk';
import { type Answer, type Prompt, type PromptInfo, bankOverlap, getPrompt, isPuzzle, koshaInfos } from '../../content';
import { loadKosha } from '../../kosha';
import { shareKeys } from '../../daily';
import { type DailyPlan, MAX_HARD_DAILY, MAX_OVERLAP, MAX_SMALL_DAILY, ROUNDS, SMALL_BANK, STAR_POINTS, type State, begin, currentPrompt, dailyPlan, init, isOver, next, orderDaily, pass, points, starsFor, submit, accepted } from '../../logic';
import { manifest } from '../../manifest';

const DAYS = Number(process.argv[2] ?? 730);
const BOT_DAYS = Number(process.argv[3] ?? 200);
await loadKosha();
const infos = new Map<string, PromptInfo>(koshaInfos().map((i) => [i.id, i]));
const first = manifest.firstDay ?? '2026-12-15';
const dateOf = (d: number): string => new Date(Date.parse(`${first}T00:00:00Z`) + d * 86400000).toISOString().slice(0, 10);
const seedOf = (d: number): number => dailySeed(dateOf(d), manifest.id);

const t0 = performance.now();
const days: string[][] = [];
for (let d = 0; d < DAYS; d++) days.push(orderDaily((dailyPlan(d) as DailyPlan).ids, seedOf(d)));
const ms = performance.now() - t0;

const bad: string[] = [];
const hist = (m: Map<number, number>): Record<string, number> => Object.fromEntries([...m].sort((a, b) => a[0] - b[0]));
const hardH = new Map<number, number>();
const smallH = new Map<number, number>();
const fam = new Map<string, number>();
let filterDays = 0;
let shapeDays = 0;
let loreDays = 0;
const lorePerDay = new Map<number, number>();
const last = new Map<string, number>();
const gaps: Record<string, number[]> = { meaning: [], hard: [], soft: [], lore: [], filter: [], shape: [] };
// two lore cards whose banks overlap more than MAX_OVERLAP: the closest they come, and how often within a week
const loreIds = [...infos.values()].filter((i) => i.daily && i.family === 'lore').map((i) => i.id);
const twins = new Map<string, string[]>(loreIds.map((a) => [a, loreIds.filter((b) => b !== a && bankOverlap(a, b) > MAX_OVERLAP)]));
let twinMin = Infinity;
const twinClose: string[] = [];
// every daily card: related cards (one group when both have one, else overlapping banks), the closest two come and how often within a week
const dailyInfos = [...infos.values()].filter((i) => i.daily);
const grouped = dailyInfos.filter((i) => i.group !== undefined).length;
const related = (a: PromptInfo, b: PromptInfo): boolean => a.id !== b.id && (a.group !== undefined && b.group !== undefined ? a.group === b.group : bankOverlap(a.id, b.id) > MAX_OVERLAP);
const rel = new Map<string, string[]>(dailyInfos.map((a) => [a.id, dailyInfos.filter((b) => related(a, b)).map((b) => b.id)]));
const relMin: Record<string, number> = { all: Infinity, meaning: Infinity, lore: Infinity, filter: Infinity };
const relWeek: string[] = [];
const classOf = (i: PromptInfo): string => (isPuzzle(i.family) ? i.family : i.family === 'lore' ? 'lore' : 'meaning');
days.forEach((ids, d) => {
  const inf = ids.map((id) => infos.get(id) as PromptInfo);
  if (new Set(ids).size !== ROUNDS) bad.push(`${d}: a card twice`);
  const puz = inf.filter((i) => isPuzzle(i.family));
  if (puz.length !== 1) bad.push(`${d}: ${puz.length} puzzle cards`);
  if (isPuzzle((inf[0] as PromptInfo).family) || (inf[0] as PromptInfo).family !== 'kind') bad.push(`${d}: opens with ${ids[0]}`);
  for (const p of inf) if (p.base !== undefined && ids.includes(p.base)) bad.push(`${d}: ${p.id} with its base`);
  const h = inf.filter((i) => i.easy === 0).length;
  if (h > MAX_HARD_DAILY) bad.push(`${d}: ${h} hard`);
  hardH.set(h, (hardH.get(h) ?? 0) + 1);
  const sm = inf.filter((i) => !isPuzzle(i.family) && i.size < SMALL_BANK).length;
  smallH.set(sm, (smallH.get(sm) ?? 0) + 1);
  for (let a = 0; a < ROUNDS; a++) for (let b = a + 1; b < ROUNDS; b++) if (bankOverlap(ids[a] as string, ids[b] as string) > MAX_OVERLAP || related(inf[a] as PromptInfo, inf[b] as PromptInfo)) bad.push(`${d}: ${ids[a]} ~ ${ids[b]}`);
  // no two cards share their chip or one of their three most familiar answers (UX review v3 P1-7)
  for (let a = 0; a < ROUNDS; a++) for (let b = a + 1; b < ROUNDS; b++) if (shareKeys(inf[a] as PromptInfo, inf[b] as PromptInfo)) bad.push(`${d}: ${ids[a]} and ${ids[b]} share a word`);
  for (const i of inf) {
    for (const t of rel.get(i.id) ?? []) {
      const at = last.get(t);
      if (at === undefined) continue;
      const g = d - at;
      relMin.all = Math.min(relMin.all as number, g);
      const c = classOf(i);
      if (c in relMin) relMin[c] = Math.min(relMin[c] as number, g);
      if (g < 7) relWeek.push(`day ${d}: ${i.id} ${g} days after ${t}`);
    }
  }
  for (const c of inf) if (c.jewels.every((j) => inf.some((o) => o !== c && o.jewels.includes(j)))) bad.push(`${d}: ${c.id} has no jewel of its own`);
  if (puz[0]?.family === 'filter') filterDays++;
  else if (puz[0]?.family === 'shape') shapeDays++;
  const nl = inf.filter((i) => i.family === 'lore').length;
  lorePerDay.set(nl, (lorePerDay.get(nl) ?? 0) + 1);
  if (nl > 0) loreDays++;
  if (inf[0]?.family === 'lore') bad.push(`${d}: opens with the lore card ${ids[0]}`);
  for (const i of inf) {
    if (i.family !== 'lore') continue;
    for (const t of twins.get(i.id) ?? []) {
      const at = last.get(t);
      if (at === undefined) continue;
      twinMin = Math.min(twinMin, d - at);
      if (d - at < 7) twinClose.push(`day ${d}: ${i.id} ${d - at} days after ${t}`);
    }
  }
  for (const i of inf) fam.set(i.family, (fam.get(i.family) ?? 0) + 1);
  for (const i of inf) {
    const at = last.get(i.id);
    if (at !== undefined) {
      const g = d - at;
      if (isPuzzle(i.family) || i.family === 'lore') (gaps[i.family] as number[]).push(g);
      else {
        (gaps.meaning as number[]).push(g);
        (gaps[i.easy === 0 ? 'hard' : 'soft'] as number[]).push(g);
      }
    }
    last.set(i.id, d);
  }
});
const stat = (xs: number[]): Record<string, number> => {
  const s = [...xs].sort((a, b) => a - b);
  return { repeats: s.length, min: s[0] ?? NaN, median: s[s.length >> 1] ?? NaN, max: s[s.length - 1] ?? NaN };
};
const pool = (f: (i: PromptInfo) => boolean): number => [...infos.values()].filter((i) => i.daily && f(i)).length;
const neverDealt = [...infos.values()].filter((i) => i.daily && !last.has(i.id)).map((i) => i.id);

// bots (as in logic.test.ts): a bot knows the taught words of its level and plays the planned day at that level
const BUILT = new Map<string, Prompt>();
const P = (id: string): Prompt => {
  let p = BUILT.get(id);
  if (p === undefined) {
    p = getPrompt(id) as Prompt;
    BUILT.set(id, p);
  }
  return p;
};
// chip: a player who copies each card's printed example (its chip) and passes the rest (UX review v3 P1-6)
type Style = 'foam' | 'chip' | 'random' | 'three' | 'jewel';
const STYLES: readonly Style[] = ['foam', 'chip', 'random', 'three', 'jewel'];
function bot(start: State, style: Style, rng: Rng): { pts: number; ok: number } {
  let s = start;
  while (!isOver(s)) {
    if (s.phase === 'preview') s = begin(s);
    else if (s.phase === 'reveal') s = next(s);
    else {
      const p = P((currentPrompt(s) as Prompt).id);
      const un = p.answers.filter((a) => !s.used.includes(a.key));
      const known = un.filter((a) => !a.tail && a.level <= s.level);
      let a: Answer | undefined;
      if (style === 'jewel') a = [...un].reverse().find((x) => x.tier === 5) ?? un.at(-1);
      else if (style === 'foam') a = known[0];
      else if (style === 'chip') a = un.find((x) => p.generic.includes(x.key));
      else if (style === 'random') a = known.length > 0 ? rng.pick(known) : undefined;
      else a = known.length > 0 ? [...rng.sample(known, Math.min(3, known.length))].sort((x, y) => y.rarity - x.rarity || y.tier - x.tier)[0] : undefined;
      s = a === undefined ? pass(s) : submit(s, a.sa);
    }
  }
  return { pts: points(s), ok: accepted(s) };
}
const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const runs: Record<Style, { pts: number; ok: number }[][]> = { foam: [], chip: [], random: [], three: [], jewel: [] };
for (const st of STYLES) runs[st] = LEVELS.map(() => []);
for (let day = 0; day < BOT_DAYS; day++) {
  const plan = dailyPlan(day) as DailyPlan;
  for (const level of LEVELS) {
    const start = init(seedOf(day), level, 'daily', 'all', plan);
    for (const st of STYLES) (runs[st][level - 1] as { pts: number; ok: number }[]).push(bot(start, st, createRng((day + 1) * 7 + level).fork(st)));
  }
}
const bots: Record<string, unknown> = {};
for (const level of LEVELS) {
  const row: Record<string, unknown> = { stars: STAR_POINTS[level] };
  for (const st of STYLES) {
    const rs = runs[st][level - 1] as { pts: number; ok: number }[];
    const h = [0, 0, 0, 0];
    for (const r of rs) h[starsFor(r.pts, r.ok, level)] = (h[starsFor(r.pts, r.ok, level)] ?? 0) + 1;
    row[st] = { median: [...rs.map((r) => r.pts)].sort((a, b) => a - b)[rs.length >> 1], max: Math.max(...rs.map((r) => r.pts)), stars0123: h };
  }
  // the thresholds closest to the current ones that keep the bands of PRD 26 with a margin; foam-only and chip-only play
  // stay at 1 ★ on at least 95 % of the days
  const f = (runs.foam[level - 1] as { pts: number }[]).map((r) => r.pts);
  const ch = (runs.chip[level - 1] as { pts: number }[]).map((r) => r.pts);
  const r = (runs.random[level - 1] as { pts: number }[]).map((x) => x.pts);
  const t = (runs.three[level - 1] as { pts: number }[]).map((x) => x.pts);
  const n = r.length;
  const [o2, o3] = STAR_POINTS[level];
  let best: [number, number, number] | null = null;
  for (let two = 5; two <= 400; two += 5) {
    if (f.filter((x) => x >= two).length > 0.05 * f.length || ch.filter((x) => x >= two).length > 0.05 * ch.length) continue;
    for (let three = two + 5; three <= 500; three += 5) {
      const rs = [...r].sort((a, b) => a - b);
      const t3 = t.filter((x) => x >= three).length / n;
      const ok =
        level === 1
          ? r.filter((x) => x >= two).length >= 0.3 * n && t.filter((x) => x >= two).length >= 0.55 * n && t3 >= 0.4 && t3 <= 0.7
          : (rs[n >> 1] as number) >= two && (rs[n >> 1] as number) < three && r.filter((x) => x >= two && x < three).length >= 0.55 * n && t3 >= 0.45 && t3 <= 0.65;
      const cost = Math.abs(two - o2) + Math.abs(three - o3);
      if (ok && (best === null || cost < best[2])) best = [two, three, cost];
    }
  }
  row['suggested'] = best ? [best[0], best[1]] : null;
  // share of the days (%) at or above some scores, for the random and the rarest-of-three bot
  const share = (xs: number[], at: number): number => Math.round((100 * xs.filter((x) => x >= at).length) / xs.length);
  row['atLeast'] = Object.fromEntries([60, 65, 70, 75, 80, 90, 100, 110, 120].map((at) => [at, [share(r, at), share(t, at)]]));
  bots[`L${level}`] = row;
}

console.log(
  JSON.stringify(
    {
      days: DAYS,
      msForAllDays: Math.round(ms),
      pools: { meaningDaily: pool((i) => ['syn', 'kind', 'lore', 'verb'].includes(i.family)), hardMeaning: pool((i) => ['syn', 'kind', 'lore', 'verb'].includes(i.family) && i.easy === 0), filterDaily: pool((i) => i.family === 'filter'), shapeDaily: pool((i) => i.family === 'shape') },
      broken: bad.length,
      brokenSample: bad.slice(0, 10),
      filterDays,
      shapeDays,
      loreDays,
      lorePerDay: hist(lorePerDay),
      cardsWithGroup: `${grouped} of ${dailyInfos.length}`,
      relatedPairs: [...rel.values()].reduce((n, v) => n + v.length, 0) / 2,
      relatedClosestDays: relMin,
      relatedWithinAWeek: relWeek.length,
      relatedWithinAWeekSample: [...relWeek].sort((a, b) => Number(a.split(" ")[3]) - Number(b.split(" ")[3])).slice(0, 8),
      overlappingLorePairs: [...twins.values()].reduce((n, v) => n + v.length, 0) / 2,
      overlappingLoreClosestDays: twinMin,
      overlappingLoreWithinAWeek: twinClose.length,
      overlappingLoreWithinAWeekSample: twinClose.slice(0, 8),
      hardPerDay: hist(hardH),
      smallMeaningBanksPerDay: hist(smallH),
      maxSmallKeptOn: [...smallH].filter(([k]) => k <= MAX_SMALL_DAILY).reduce((a, [, v]) => a + v, 0),
      cardsByFamily: Object.fromEntries(fam),
      gapsInDays: Object.fromEntries(Object.entries(gaps).map(([k, v]) => [k, stat(v)])),
      neverDealt,
      bots,
    },
    null,
    1,
  ),
);
