// The site's illustrations, drawn in code so every page shares one set.
// Each function returns SVG markup standing on y = 0, facing right.
// Rule of the palette: only the customer's own cargo is red.
export const paint = {
  ink: '#12303a',
  cargo: '#d8402a',
  cargoDark: '#a92d1b',
  crane: '#f0b429',
  sea: '#1d6f7a',
  steel: '#8fa5aa',
  pale: '#f6f8f7',
  glass: '#a8d5de',
};

const stock = [
  ['#2f7f8a', '#22626b'],
  ['#e3b04b', '#ba8a2d'],
  ['#dfe6e4', '#b7c4c2'],
  ['#4a6670', '#36505a'],
];

export const BOX = { w: 164, h: 70 };

/** A 20-foot container. `tint` picks someone else's paint; leave it out for ours. */
export function container(x: number, y: number, tint?: number): string {
  const [face, shade] = tint === undefined ? [paint.cargo, paint.cargoDark] : stock[tint % stock.length]!;
  const ribs = Array.from({ length: 12 }, (_, i) => `M${x + 14 + i * 12.4} ${y + 9}v${BOX.h - 18}`).join('');
  return `<rect x="${x}" y="${y}" width="${BOX.w}" height="${BOX.h}" fill="${face}"/>
    <path d="${ribs}" stroke="${shade}" stroke-width="3.5"/>
    <path d="M${x} ${y + 3}h${BOX.w}M${x} ${y + BOX.h - 3}h${BOX.w}" stroke="${shade}" stroke-width="6"/>`;
}

const wheel = (x: number, r = 16) =>
  `<circle cx="${x}" cy="${-r}" r="${r}" fill="${paint.ink}"/><circle cx="${x}" cy="${-r}" r="${r * 0.42}" fill="${paint.steel}"/>`;

/** Length 262. The container sits at x = 8, y = -110. */
export const truck = (loaded = false) => `
  <path d="M4 -40h196v10H4z" fill="${paint.ink}"/>
  <path d="M188 -30v-92q0-6 6-6h34q7 0 10 7l15 37q3 6 3 12v42z" fill="${paint.pale}"/>
  <path d="M212 -116h18q4 0 6 5l12 31h-36z" fill="${paint.glass}"/>
  <path d="M188 -34h68v10h-68z" fill="${paint.ink}"/>
  <path d="M248 -52h9v10h-9z" fill="${paint.crane}"/>
  ${[34, 72, 206, 238].map((x) => wheel(x)).join('')}
  ${loaded ? container(8, -110) : ''}`;

/** Length 700; y = 0 is the waterline. The open slot is at x = 300, y = -200. */
export const ship = (loaded = false) => `
  ${[[130, 0], [300, 2], [470, 3]].map(([x, t]) => container(x!, -130, t)).join('')}
  ${container(130, -200, 1)}${container(470, -200, 0)}
  ${loaded ? container(300, -200) : ''}
  <path d="M28 -60v-190h72v190z" fill="${paint.pale}"/>
  <path d="M18 -262h96v14H18z" fill="${paint.pale}"/>
  <path d="M28 -240h72v14H28z" fill="${paint.ink}"/>
  ${[-206, -176, -146, -116, -86].map((y) => `<path d="M38 ${y}h52" stroke="${paint.steel}" stroke-width="8" stroke-dasharray="10 11"/>`).join('')}
  <path d="M56 -262v-40h24v40z" fill="${paint.crane}"/>
  <path d="M0 -62h652q26 0 48-14l-34 116H26Q8 6 0 -62z" fill="${paint.ink}"/>
  <path d="M10 -14h672l-5 14H14z" fill="${paint.crane}"/>`;

/** Length 566. The front wagon's neighbour, at x = 10, y = -110, is ours. */
export const train = (loaded = false) => `
  ${[0, 192].map((x) => `<path d="M${x} -40h184v12H${x}z" fill="${paint.ink}"/>${[26, 60, 124, 158].map((w) => wheel(x + w, 13)).join('')}`).join('')}
  <path d="M180 -32h16M372 -32h16" stroke="${paint.ink}" stroke-width="6"/>
  ${container(202, -110, 2)}${loaded ? container(10, -110) : ''}
  <path d="M386 -28v-92h122q22 0 34 20l22 46q2 4 2 10v16z" fill="${paint.crane}"/>
  <path d="M500 -108h12q12 0 18 11l11 23h-41z" fill="${paint.glass}"/>
  <path d="M400 -104h78v34h-78z" fill="none" stroke="${paint.ink}" stroke-width="4"/>
  <path d="M412 -104v34M426 -104v34M440 -104v34M454 -104v34M466 -104v34" stroke="${paint.ink}" stroke-width="3"/>
  <path d="M386 -42h178v14H386z" fill="${paint.ink}"/>
  ${[416, 450, 506, 540].map((x) => wheel(x, 13)).join('')}`;

/** Length 158. */
export const van = () => `
  <path d="M0 -20v-68q0-6 6-6h84q10 0 17 9l22 27 22 6q7 2 7 10v22z" fill="${paint.cargo}"/>
  <path d="M94 -84q6 0 10 6l16 21H88v-27z" fill="${paint.glass}"/>
  <path d="M0 -26h158v8H0z" fill="${paint.cargoDark}"/>
  <path d="M78 -86v62" stroke="${paint.cargoDark}" stroke-width="3"/>
  ${wheel(34, 15)}${wheel(124, 15)}`;

/** Length 330, drawn from y = -120 to 0. */
export const plane = () => `
  <path d="M20 -58 0 -118h30l44 54z" fill="${paint.crane}"/>
  <path d="M18 -62h250q44 0 60 26-14 18-60 18H90Q40 -18 18 -62z" fill="${paint.pale}"/>
  <path d="M278 -56q24 2 36 14h-36z" fill="${paint.glass}"/>
  <path d="M84 -36h96" stroke="${paint.sea}" stroke-width="10"/>
  <path d="M202 -34 110 0H84l50-34z" fill="${paint.steel}"/>
  <path d="M140 -12h40q8 0 8 8t-8 8h-40z" fill="${paint.ink}"/>`;

/** Quay crane, 1 unit = 1 unit of the scene. Boom runs from `left` to `right`. */
export function crane(legA: number, legB: number, left: number, right: number): string {
  const mast = (legA + legB) / 2;
  return `<g fill="none" stroke="${paint.crane}">
    <path d="M${legA} 0V-310M${legB} 0V-310" stroke-width="16"/>
    <path d="M${legA} -150H${legB}M${legA} -150 ${legB} -310" stroke-width="9"/>
    <path d="M${left} -316H${right}" stroke-width="16"/>
    <path d="M${mast - 40} -316 ${mast} -400 ${mast + 40} -316M${mast} -400 ${left + 30} -318M${mast} -400 ${right - 30} -318" stroke-width="6"/>
  </g>
  <path d="M${legA - 20} -10h40v10h-40zM${legB - 20} -10h40v10h-40z" fill="${paint.ink}"/>`;
}

export const tree = (x: number, s = 1) => `<g transform="translate(${x} 0) scale(${s})">
  <path d="M-4 0v-40h8V0z" fill="#5b5148"/><ellipse cx="0" cy="-66" rx="28" ry="38" fill="#3f8468"/></g>`;

export const turbine = (x: number, s = 1) => `<g transform="translate(${x} 0) scale(${s})">
  <path d="M-5 0 -2 -230h4L5 0z" fill="${paint.pale}"/>
  <g transform="translate(0 -230)"><g class="blades">
    ${[0, 120, 240].map((a) => `<path transform="rotate(${a})" d="M-4 0Q-8 -40 0 -110 6 -40 4 0z" fill="${paint.pale}"/>`).join('')}
  </g></g></g>`;

/** Fixed structures along the way. */
export const factory = () => `
  <path d="M40 0v-190l90 50v-50l90 50v-50l90 50v-50l90 50V0z" fill="#d5dcd9"/>
  <path d="M40 -26h360V0H40z" fill="${paint.steel}"/>
  ${[70, 160].map((x) => `<path class="lit" d="M${x} -104h54v34h-54z" fill="${paint.glass}"/>`).join('')}
  <path d="M262 -112h112V0H262z" fill="${paint.ink}"/>
  <path d="M262 -124h124v14H262z" fill="${paint.crane}"/>`;

export const warehouse = () => `
  <path d="M0 0v-206l470-54 470 54V0z" fill="#d5dcd9"/>
  <path d="M0 -206 470 -260 940 -206v22L470 -238 0 -184z" fill="${paint.sea}"/>
  <path d="M0 -26h940V0H0z" fill="${paint.steel}"/>
  ${[90, 250, 410, 570].map((x) => `<path d="M${x} 0v-118h112V0z" fill="${paint.ink}"/><path d="M${x + 8} 0v-104h96V0z" fill="#e9eeec"/><path d="M${x + 8} -84h96M${x + 8} -62h96M${x + 8} -40h96M${x + 8} -18h96" stroke="#b7c4c2" stroke-width="3"/>`).join('')}
  ${[100, 260, 420, 580, 740].map((x) => `<path class="lit" d="M${x} -164h92v22h-92z" fill="${paint.glass}"/>`).join('')}`;

export const shop = () => `
  <path d="M0 0v-250h300V0z" fill="#e8cdb0"/>
  <path d="M-10 -262h320v16H-10z" fill="${paint.ink}"/>
  ${[36, 124, 212].map((x) => `<path class="lit" d="M${x} -220h52v56h-52z" fill="${paint.glass}"/>`).join('')}
  <path d="M24 -112h150V-14H24z" class="lit" fill="${paint.glass}"/>
  <path d="M202 -112h70V0h-70z" fill="${paint.sea}"/>
  <path d="M8 -146h284l14 34H-6z" fill="${paint.crane}"/>
  <path d="M0 -14h202V0H0z" fill="#c9a985"/>`;

/** A border post: booth and raised barrier. */
export const border = () => `
  <path d="M300 0v-150h96V0z" fill="${paint.pale}"/>
  <path d="M288 -164h120v16H288z" fill="${paint.sea}"/>
  <path d="M316 -118h64v44h-64z" fill="${paint.glass}"/>
  <path d="M424 0v-60h16V0z" fill="${paint.ink}"/>
  <path d="M432 -56 520 -230" stroke="${paint.crane}" stroke-width="13"/>
  <path d="M432 -56 520 -230" stroke="${paint.ink}" stroke-width="13" stroke-dasharray="24 24"/>`;
