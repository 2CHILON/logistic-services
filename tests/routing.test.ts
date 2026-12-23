import assert from 'node:assert/strict';
import { test } from 'node:test';
import { lanes, places, type Point } from '../src/data/ports.ts';
import { landPolygons } from '../src/lib/landmap.ts';
import { greatCircle, locate, planRoute } from '../src/lib/routing.ts';

const nm = (km: number) => km / 1.852;
const rings = landPolygons();

const onLand = ([x, y]: Point) => [-360, 0, 360].some((turn) => inRings(x + turn, y));

function inRings(x: number, y: number): boolean {
  let inside = false;
  for (const ring of rings) {
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [xi, yi] = ring[i]!;
      const [xj, yj] = ring[j]!;
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
    }
  }
  return inside;
}

test('sea lanes stay in the water', () => {
  const harbours = new Set(places.map((p) => p.id));
  const aground = lanes
    // Canals, the Gulf of Suez and harbour approaches cross the coarse coastline.
    .filter(([a, , tag]) => !tag && !harbours.has(a))
    .filter(([a, b]) => greatCircle(locate(a), locate(b)).some(onLand))
    .map(([a, b]) => `${a} to ${b}`);
  assert.deepEqual(aground, []);
});

test('every pair of ports is connected by sea, with or without Suez', () => {
  for (const a of places)
    for (const b of places)
      if (a !== b)
        for (const avoid of [false, true])
          assert.ok(planRoute(a.id, b.id, 'sea', avoid), `${a.name} to ${b.name}`);
});

test('sea distances are close to published port-to-port figures', () => {
  const expected: [string, string, number][] = [
    ['shanghai', 'rotterdam', 10500],
    ['singapore', 'rotterdam', 8300],
    ['rotterdam', 'newyork', 3350],
    ['shanghai', 'losangeles', 5700],
  ];
  for (const [a, b, miles] of expected) {
    const got = nm(planRoute(a, b, 'sea')!.km);
    assert.ok(Math.abs(got - miles) / miles < 0.07, `${a} to ${b}: ${Math.round(got)} nm`);
  }
});

test('avoiding Suez sends Asia to Europe round the Cape', () => {
  const canal = planRoute('shanghai', 'rotterdam', 'sea')!;
  const cape = planRoute('shanghai', 'rotterdam', 'sea', true)!;
  assert.ok(canal.viaSuez && !cape.viaSuez);
  assert.ok(nm(cape.km - canal.km) > 2500);
  assert.ok(Math.min(...cape.line.map(([, lat]) => lat)) < -34);
});

test('road freight is only offered within one road network', () => {
  assert.ok(planRoute('hamburg', 'istanbul', 'road'));
  assert.equal(planRoute('hamburg', 'newyork', 'road'), null);
});

test('Pacific routes cross the date line without jumping', () => {
  const { line } = planRoute('yokohama', 'losangeles', 'sea')!;
  for (let i = 1; i < line.length; i++) assert.ok(Math.abs(line[i]![0] - line[i - 1]![0]) < 20);
});
