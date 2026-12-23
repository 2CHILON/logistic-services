// Route planner: reads the form, asks routing.ts for a route, and draws it.
import { place, planRoute, project, MAP, type Mode, type Route } from '../lib/routing.ts';

const modeNote: Record<Mode, string> = {
  sea: 'Port to port, by the usual shipping lanes. The range covers direct sailings and services with several port calls.',
  air: 'Straight-line distance. The days include handling and customs at both ends.',
  road: 'Estimated driving distance. The days allow for drivers’ rest hours.',
};

export function startPlanner(root: HTMLElement) {
  const get = <T extends Element>(name: string) => root.querySelector<T>(`[data-part="${name}"]`)!;
  const form = get<HTMLFormElement>('form');
  const map = get<SVGSVGElement>('map');
  const line = get<SVGPathElement>('line');
  const ends = [get<SVGGElement>('from'), get<SVGGElement>('to')];
  const suez = get<HTMLElement>('suez');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = [0, 0, MAP.width, MAP.height];
  let animation = 0;

  function show(box: number[]) {
    frame = box;
    map.setAttribute('viewBox', box.map((n) => n.toFixed(1)).join(' '));
    // Keeps labels and dots one size on screen at any zoom.
    map.style.setProperty('--unit', String(box[2]! / map.clientWidth));
  }

  function zoomTo(box: number[]) {
    cancelAnimationFrame(animation);
    if (calm.matches) return show(box);
    const start = performance.now();
    const from = frame;
    const step = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / 700));
      const e = 1 - (1 - t) ** 3;
      show(from.map((v, i) => v + (box[i]! - v) * e));
      if (t < 1) animation = requestAnimationFrame(step);
    };
    animation = requestAnimationFrame(step);
  }

  /** A frame around the route, with room for labels, in the map's own shape. */
  function around(points: [number, number][]): number[] {
    const xs = points.map((p) => p[0]);
    const ys = points.map((p) => p[1]);
    const aspect = map.clientWidth / map.clientHeight;
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const width = Math.max((x1 - x0) * (map.clientWidth < 600 ? 1.5 : 1.35), (y1 - y0) * 1.4 * aspect, 170);
    const height = width / aspect;
    return [(x0 + x1 - width) / 2, (y0 + y1 - height) / 2, width, height];
  }

  function draw(route: Route) {
    const points = route.line.map(project);
    line.setAttribute('d', 'M' + points.map((p) => p.map((n) => n.toFixed(1)).join(' ')).join('L'));
    [points[0]!, points.at(-1)!].forEach(([x, y], i) => {
      const other = i ? points[0]! : points.at(-1)!;
      ends[i]!.setAttribute('transform', `translate(${x} ${y})`);
      const label = ends[i]!.querySelector('text')!;
      label.textContent = place(String(new FormData(form).get(i ? 'to' : 'from')))!.name;
      // Put each name on the side facing away from the route.
      label.classList.toggle('left', x < other[0]);
    });
    if (!calm.matches) line.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 1100, easing: 'ease-out' });
    zoomTo(around(points));
  }

  function update() {
    const data = new FormData(form);
    const [from, to, mode] = [String(data.get('from')), String(data.get('to')), data.get('mode') as Mode];
    const route = planRoute(from, to, mode, data.has('avoidSuez'));
    const message = get<HTMLElement>('message');
    const result = get<HTMLElement>('result');

    suez.hidden = mode !== 'sea' || !planRoute(from, to, 'sea')?.viaSuez;
    result.hidden = !route;
    message.hidden = Boolean(route);
    line.style.display = ends[0]!.style.display = ends[1]!.style.display = route ? '' : 'none';
    if (!route) {
      message.textContent = from === to
        ? 'Choose two different places.'
        : 'There is no practical road route between these two. Try sea or air.';
      return;
    }
    const km = Math.round(route.km / 10) * 10;
    get('distance').textContent = mode === 'sea'
      ? `${(Math.round(route.km / 18.52) * 10).toLocaleString('en')} nautical miles`
      : `${km.toLocaleString('en')} km`;
    get('days').textContent = `${route.days[0]} to ${route.days[1]} days`;
    const canals = [route.viaSuez && 'the Suez Canal', route.viaPanama && 'the Panama Canal'].filter(Boolean);
    get('note').textContent = (canals.length ? `Goes through ${canals.join(' and ')}. ` : '') + modeNote[mode];
    get<HTMLAnchorElement>('quote').href = `/quote?${new URLSearchParams({ from: place(from)!.name, to: place(to)!.name, mode })}`;
    draw(route);
  }

  form.addEventListener('change', update);
  form.addEventListener('submit', (e) => e.preventDefault());
  let lastWidth = 0;
  new ResizeObserver(() => {
    if (map.clientWidth !== lastWidth) { lastWidth = map.clientWidth; update(); }
  }).observe(map);
}
