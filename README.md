# Logistic Services

Website for a door-to-door logistics company. Built with [Astro](https://astro.build) and TypeScript.
Every page is plain HTML with small scripts only where something moves or calculates.

## Run it

Needs Node 22.18 or newer.

```sh
npm install
npm run dev      # http://localhost:4321
npm test         # checks the route engine
npm run check    # type check
npm run build    # writes the finished site to dist/
```

## Before going live

- Put the real name, email, phone and hours in `src/config/site.ts`. The current email and phone are placeholders.
- Review the services, times and limits in `src/data/services.ts`, and the promises in `src/data/journey.ts`.
- The tracking page uses sample shipments. Connect a real system in `src/data/shipments.ts`.
- The quote form opens the visitor's email app. No server is needed, and nothing is stored.

## How it is put together

| Folder | Holds |
| --- | --- |
| `src/pages` | One file per page |
| `src/components` | Sections of pages |
| `src/scripts` | Browser code for the home page journey and the route planner |
| `src/lib` | Route calculation, map outline and illustrations |
| `src/data`, `src/config` | Text and figures to edit |
| `tests` | Checks for the route engine |

### The route planner

`src/data/ports.ts` lists ports, turning points at sea and the lanes between them. `src/lib/routing.ts` finds the
shortest way through with Dijkstra's algorithm, so ships go round continents instead of over them. The tests check that
lanes stay off land and that four distances match typical published figures within 7%. Results are for planning only.

To add a port, add it to `places`, then join it to a nearby turning point in `lanes`.

Land outline: Natural Earth (public domain), through the `world-atlas` package. Typeface: Archivo (SIL Open Font License).
