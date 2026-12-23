// Drives the home page scene: scroll position in, positions of the truck,
// cranes, ship, train, van and cargo out. Without JavaScript, or when the
// visitor prefers less motion, the page shows a still scene and plain captions.
import { legs, scene } from '../data/journey.ts';

type Stop = [at: number, value: number];

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (t: number) => t * t * (3 - 2 * t);

/** Value at `p`, easing between the listed stops. */
function track(p: number, stops: readonly Stop[]): number {
  if (p <= stops[0]![0]) return stops[0]![1];
  for (let i = 1; i < stops.length; i++) {
    const [a, from] = stops[i - 1]!;
    const [b, to] = stops[i]!;
    if (p <= b) return from + (to - from) * ease((p - a) / (b - a));
  }
  return stops.at(-1)![1];
}

const sky: [number, [number, number, number]][] = [
  [0, [247, 226, 200]], [0.14, [201, 230, 234]], [0.5, [191, 225, 230]], [0.64, [242, 185, 138]],
  [0.76, [38, 72, 94]], [0.86, [38, 72, 94]], [0.95, [247, 226, 200]],
];

function skyAt(p: number): string {
  const channel = (i: number) => Math.round(track(p, sky.map(([at, rgb]): Stop => [at, rgb[i]!])));
  return `rgb(${channel(0)} ${channel(1)} ${channel(2)})`;
}

const ON_TRUCK_Y = scene.ground - 110;
const ON_SHIP_Y = scene.water - 200;
const HOISTED_Y = 220;
const { truck, ship, train, van } = scene;
const pickUpA = truck[1] + 8;
const putDownA = ship[0] + 300;
const pickUpB = ship[1] + 300;
const putDownB = train[0] + 10;

function layout(p: number) {
  const truckX = track(p, [[0.03, truck[0]], [0.2, truck[1]]]);
  const shipX = track(p, [[0.36, ship[0]], [0.57, ship[1]]]);
  const trainX = track(p, [[0.71, train[0]], [0.86, train[1]]]);
  const vanX = track(p, [[0.86, van[0]], [0.97, van[1]]]);
  const trolleyA = track(p, [[0.26, pickUpA], [0.31, putDownA]]);
  const trolleyB = track(p, [[0.61, pickUpB], [0.66, putDownB]]);

  let box = { x: truckX + 8, y: ON_TRUCK_Y };
  if (p > 0.21) box = { x: trolleyA, y: track(p, [[0.21, ON_TRUCK_Y], [0.26, HOISTED_Y], [0.31, HOISTED_Y], [0.35, ON_SHIP_Y]]) };
  if (p > 0.35) box = { x: shipX + 300, y: ON_SHIP_Y };
  if (p > 0.57) box = { x: trolleyB, y: track(p, [[0.57, ON_SHIP_Y], [0.61, HOISTED_Y], [0.66, HOISTED_Y], [0.7, ON_TRUCK_Y]]) };
  if (p > 0.7) box = { x: trainX + 10, y: ON_TRUCK_Y };

  const hoistA = p < 0.21 ? track(p, [[0.17, HOISTED_Y], [0.21, ON_TRUCK_Y]]) : p < 0.35 ? box.y : track(p, [[0.35, ON_SHIP_Y], [0.4, HOISTED_Y]]);
  const hoistB = p < 0.57 ? track(p, [[0.53, HOISTED_Y], [0.57, ON_SHIP_Y]]) : p < 0.7 ? box.y : track(p, [[0.7, ON_TRUCK_Y], [0.75, HOISTED_Y]]);
  const focus = p > 0.86 ? Math.max(box.x + 82, vanX + 80) : box.x + 82;

  return { truckX, shipX, trainX, vanX, trolleyA, trolleyB, hoistA, hoistB, box, focus };
}

export function startJourney(root: HTMLElement) {
  const get = <T extends Element>(name: string) => root.querySelector<T>(`[data-part="${name}"]`)!;
  const view = get<HTMLElement>('view');
  const hero = get<HTMLElement>('hero');
  const svg = get<SVGSVGElement>('svg');
  const captions = [...root.querySelectorAll<HTMLElement>('[data-leg]')];
  const part = Object.fromEntries(
    ['world', 'far', 'truck', 'ship', 'train', 'van', 'box', 'plane', 'sun', 'veil', 'hoistA', 'hoistB', 'cableA', 'cableB']
      .map((name) => [name, get<SVGElement>(name)]),
  ) as Record<string, SVGElement>;
  const move = (name: string, x: number, y: number) => part[name]!.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);

  let width = 1200;
  let height = 680;
  let shown = -1;
  let frame = 0;

  function measure() {
    // At least 680 units tall and 440 wide, whatever the screen's shape.
    const aspect = view.clientWidth / view.clientHeight;
    height = Math.max(680, 440 / aspect);
    width = height * aspect;
    svg.setAttribute('viewBox', `0 ${600 - height} ${width} ${height}`);
  }

  function draw(p: number) {
    const s = layout(p);
    const lead = width > 700 ? 0.6 : 0.5;
    const camera = Math.min(scene.width - width, Math.max(0, s.focus - width * lead));
    move('world', -camera, 0);
    move('far', -camera * 0.3, 0);
    move('truck', s.truckX, scene.ground);
    move('ship', s.shipX, scene.water);
    move('train', s.trainX, scene.ground);
    move('van', s.vanX, scene.ground);
    move('box', s.box.x, s.box.y);
    // The plane overtakes the ship, then climbs out of view.
    move('plane', track(p, [[0.41, 2100], [0.58, 6900]]), track(p, [[0.5, 170], [0.58, -1200]]));
    move('hoistA', s.trolleyA, s.hoistA);
    move('hoistB', s.trolleyB, s.hoistB);
    // Cables reach from the boom (y = 164) down to the lifting frame.
    part.cableA!.setAttribute('d', `M24 0V${164 - s.hoistA}M140 0V${164 - s.hoistA}`);
    part.cableB!.setAttribute('d', `M24 0V${164 - s.hoistB}M140 0V${164 - s.hoistB}`);

    const night = track(p, [[0.6, 0], [0.76, 1], [0.86, 1], [0.94, 0]]);
    move('sun', width * 0.82, track(p, [[0, 330], [0.3, 60], [0.5, 80], [0.72, 520], [0.88, 520], [1, 250]]));
    part.veil!.setAttribute('opacity', (night * 0.42).toFixed(2));
    view.style.backgroundColor = skyAt(p);
    view.classList.toggle('night', night > 0.5);

    hero.style.opacity = String(1 - clamp((p - 0.02) / 0.04));
    hero.inert = p > 0.05;
    captions.forEach((el, i) => el.classList.toggle('on', p >= legs[i]!.from && p < legs[i]!.to + (i === legs.length - 1 ? 1 : 0)));
  }

  function tick() {
    const top = parseFloat(getComputedStyle(get<HTMLElement>('stage')).top) || 0;
    const box = root.getBoundingClientRect();
    const target = clamp((top - box.top) / (box.height - view.clientHeight));
    // Ease towards the scroll position so wheel steps do not look jerky.
    shown = shown < 0 || Math.abs(target - shown) < 0.0004 ? target : shown + (target - shown) * 0.2;
    draw(shown);
    frame = shown === target ? 0 : requestAnimationFrame(tick);
  }
  const request = () => { frame ||= requestAnimationFrame(tick); };

  root.classList.add('live');
  measure();
  tick();
  addEventListener('scroll', request, { passive: true });
  new ResizeObserver(() => { measure(); shown = -1; request(); }).observe(view);
}
