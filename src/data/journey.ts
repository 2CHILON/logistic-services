// Captions for the scrolling journey on the home page. `from` and `to` are
// fractions of the scroll during which each caption is shown.
export interface Leg {
  from: number;
  to: number;
  title: string;
  text: string;
}

export const legs: Leg[] = [
  { from: 0.07, to: 0.2, title: 'Collected from your door', text: 'We book the truck, check the load against the paperwork and seal it in front of you.' },
  { from: 0.21, to: 0.36, title: 'Lifted aboard', text: 'Export customs is cleared before the box reaches the quay, so it makes the sailing it was booked on.' },
  { from: 0.37, to: 0.56, title: 'Across the water', text: 'You see the ship’s position and any change to its arrival. In a hurry? The same job can fly instead.' },
  { from: 0.57, to: 0.7, title: 'Landed and cleared', text: 'Import duty and tax are worked out while the ship is still at sea. Nothing waits on a form.' },
  { from: 0.71, to: 0.86, title: 'Inland by rail', text: 'Long inland stretches go by train where there is a good line, and by road where there is not.' },
  { from: 0.87, to: 1, title: 'Delivered and signed for', text: 'The box is unpacked at the warehouse and your goods go out for delivery. You get the signature the same day.' },
];

/** Where things stand in the scene. x runs left to right; y runs down. */
export const scene = {
  width: 9900,
  ground: 480,
  water: 505,
  quayA: 2020,
  quayB: 5400,
  truck: [400, 1708],
  craneA: { legs: [1690, 1990], boom: [1640, 2560] },
  ship: [2060, 4670],
  craneB: { legs: [5430, 5740], boom: [4850, 5800] },
  train: [5490, 7520],
  warehouse: 7400,
  van: [8080, 9170],
  shop: 9370,
} as const;
