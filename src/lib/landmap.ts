// Turns the public-domain Natural Earth land outline into one SVG path.
// Runs only at build time: visitors download the path, not the map library.
import { createRequire } from 'node:module';
import { feature } from 'topojson-client';
import type { FeatureCollection, MultiPolygon, Polygon } from 'geojson';
import { project, unwrap } from './routing.ts';
import type { Point } from '../data/ports.ts';

const require = createRequire(import.meta.url);

export function landPolygons(): Point[][] {
  const atlas = require('world-atlas/land-110m.json');
  const land = feature(atlas, atlas.objects.land) as unknown as FeatureCollection<Polygon | MultiPolygon>;
  return land.features
    .flatMap(({ geometry }) =>
      geometry.type === 'Polygon'
        ? (geometry.coordinates as Point[][])
        : (geometry.coordinates as Point[][][]).flat(),
    )
    .map(unwrap);
}

export function landPath(): string {
  return landPolygons()
    .filter((ring) => ring.some(([, lat]) => lat > -58)) // leave out Antarctica
    .map((ring) => 'M' + ring.map((p) => project(p).map((n) => n.toFixed(1)).join(' ')).join('L') + 'Z')
    .join('');
}
