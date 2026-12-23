// Works out how freight would travel between two places: the line on the map,
// the distance, and a planning range in days.
import { lanes, places, waypoints, type Place, type Point } from '../data/ports.ts';

export type Mode = 'sea' | 'air' | 'road';

export interface Route {
  mode: Mode;
  /** Longitudes run on past 180 where needed, so the line never jumps. */
  line: Point[];
  km: number;
  days: [number, number];
  viaSuez: boolean;
  viaPanama: boolean;
}

const EARTH_KM = 6371;
const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;

export function distance([lon1, lat1]: Point, [lon2, lat2]: Point): number {
  const a =
    Math.sin(rad(lat2 - lat1) / 2) ** 2 +
    Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(rad(lon2 - lon1) / 2) ** 2;
  return 2 * EARTH_KM * Math.asin(Math.sqrt(a));
}

/** Points along the shortest path over the globe, about one every 150 km. */
export function greatCircle(a: Point, b: Point): Point[] {
  const angle = distance(a, b) / EARTH_KM;
  if (angle === 0) return [a];
  const steps = Math.max(1, Math.ceil((angle * EARTH_KM) / 150));
  const xyz = ([lon, lat]: Point) => [
    Math.cos(rad(lat)) * Math.cos(rad(lon)),
    Math.cos(rad(lat)) * Math.sin(rad(lon)),
    Math.sin(rad(lat)),
  ];
  const [p, q] = [xyz(a), xyz(b)];
  return Array.from({ length: steps + 1 }, (_, i) => {
    const s = Math.sin(angle * (1 - i / steps)) / Math.sin(angle);
    const t = Math.sin((angle * i) / steps) / Math.sin(angle);
    const [x, y, z] = p.map((v, k) => v * s + q[k]! * t) as [number, number, number];
    return [deg(Math.atan2(y, x)), deg(Math.atan2(z, Math.hypot(x, y)))];
  });
}

/** Shifts longitudes so a line crossing the date line stays continuous. */
export function unwrap(line: Point[]): Point[] {
  let shift = 0;
  return line.map(([lon, lat], i) => {
    const step = i ? lon - line[i - 1]![0] : 0;
    if (step > 180) shift -= 360;
    if (step < -180) shift += 360;
    return [lon + shift, lat];
  });
}

export const place = (id: string): Place | undefined => places.find((p) => p.id === id);

export function locate(id: string): Point {
  const at = place(id)?.at ?? waypoints[id];
  if (!at) throw new Error(`Unknown place: ${id}`);
  return at;
}

const graph = new Map<string, { to: string; km: number; tag?: string }[]>();
for (const [a, b, tag] of lanes) {
  const km = distance(locate(a), locate(b));
  for (const [from, to] of [[a, b], [b, a]] as const) {
    graph.set(from, [...(graph.get(from) ?? []), { to, km, tag }]);
  }
}

/**
 * Panama has limited slots and size limits, so carriers only choose it when it
 * saves real distance. This handicap affects the choice, not the reported km.
 */
const PANAMA_HANDICAP_KM = 2500;

/** Dijkstra's shortest path over the sea lanes. */
function seaPath(from: string, to: string, avoidSuez: boolean) {
  const best = new Map([[from, 0]]);
  const previous = new Map<string, { from: string; km: number; tag?: string }>();
  const open = new Set([from]);
  while (open.size) {
    let here = '';
    for (const id of open) if (!here || best.get(id)! < best.get(here)!) here = id;
    if (here === to) break;
    open.delete(here);
    for (const lane of graph.get(here) ?? []) {
      if (avoidSuez && lane.tag === 'suez') continue;
      const cost = best.get(here)! + lane.km + (lane.tag === 'panama' ? PANAMA_HANDICAP_KM : 0);
      if (cost < (best.get(lane.to) ?? Infinity)) {
        best.set(lane.to, cost);
        previous.set(lane.to, { from: here, km: lane.km, tag: lane.tag });
        open.add(lane.to);
      }
    }
  }
  const ids = [to];
  const tags = new Set<string>();
  let km = 0;
  while (ids[0] !== from) {
    const step = previous.get(ids[0]!);
    if (!step) return null;
    km += step.km;
    if (step.tag) tags.add(step.tag);
    ids.unshift(step.from);
  }
  return { ids, km, tags };
}

/** Roads wind: a truck drives roughly 30% further than the straight line. */
const ROAD_DETOUR = 1.3;

/** Returns null when the mode cannot serve the pair. */
export function planRoute(fromId: string, toId: string, mode: Mode, avoidSuez = false): Route | null {
  const from = place(fromId);
  const to = place(toId);
  if (!from || !to || from === to) return null;

  if (mode === 'sea') {
    const path = seaPath(from.id, to.id, avoidSuez);
    if (!path) return null;
    const line = path.ids.slice(1).flatMap((id, i) => {
      const leg = greatCircle(locate(path.ids[i]!), locate(id));
      return i ? leg.slice(1) : leg;
    });
    const nm = path.km / 1.852;
    // 17 knots with direct sailing, or 13 knots with a few days of port calls.
    const days: [number, number] = [Math.ceil(nm / (17 * 24)), Math.ceil(nm / (13 * 24)) + 3];
    return {
      mode, line: unwrap(line), km: path.km, days,
      viaSuez: path.tags.has('suez'), viaPanama: path.tags.has('panama'),
    };
  }

  if (mode === 'road' && (!from.road || from.road !== to.road)) return null;
  const straight = distance(from.at, to.at);
  const km = mode === 'road' ? straight * ROAD_DETOUR : straight;
  const days: [number, number] =
    mode === 'air' ? [2, straight > 6000 ? 6 : 5] : [Math.ceil(km / 650), Math.ceil(km / 450) + 1];
  return { mode, line: unwrap(greatCircle(from.at, to.at)), km, days, viaSuez: false, viaPanama: false };
}

/** Map projection shared by the build-time land outline and the live route. */
const X_SCALE = 3.28;
const Y_SCALE = 4;
export const MAP = { width: 360 * X_SCALE, height: 140 * Y_SCALE };
export const project = ([lon, lat]: Point): Point => [(lon + 180) * X_SCALE, (80 - lat) * Y_SCALE];
