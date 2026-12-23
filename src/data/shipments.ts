// Sample shipments for the tracking page. Replace `findShipment` with a call
// to the company's transport system when there is one.
export interface Shipment {
  ref: string;
  from: string;
  to: string;
  goods: string;
  mode: string;
  status: string;
  /** Share of the journey completed, 0 to 1. */
  progress: number;
  events: { when: string; what: string; where: string; state: 'done' | 'now' | 'next' }[];
}

export const shipments: Shipment[] = [
  {
    ref: 'DEMO-1001', from: 'Shanghai', to: 'Rotterdam', goods: '1 × 40 ft container, furniture', mode: 'Sea',
    status: 'At sea, on schedule', progress: 0.55,
    events: [
      { when: 'Day 1', what: 'Collected and sealed', where: 'Supplier, Shanghai', state: 'done' },
      { when: 'Day 3', what: 'Export customs cleared', where: 'Shanghai', state: 'done' },
      { when: 'Day 5', what: 'Loaded and sailed', where: 'Port of Shanghai', state: 'done' },
      { when: 'Day 21', what: 'Passing Sri Lanka', where: 'Indian Ocean', state: 'now' },
      { when: 'Day 38', what: 'Arrives in port', where: 'Rotterdam', state: 'next' },
      { when: 'Day 40', what: 'Delivery', where: 'Your warehouse', state: 'next' },
    ],
  },
  {
    ref: 'DEMO-2002', from: 'Mumbai', to: 'New York', goods: '620 kg, medical devices', mode: 'Air',
    status: 'Held at customs: invoice needs a tariff code', progress: 0.8,
    events: [
      { when: 'Day 1', what: 'Collected', where: 'Supplier, Mumbai', state: 'done' },
      { when: 'Day 2', what: 'Departed', where: 'Mumbai airport', state: 'done' },
      { when: 'Day 3', what: 'Waiting for a tariff code from you', where: 'New York customs', state: 'now' },
      { when: 'Day 4', what: 'Delivery, once released', where: 'Your site', state: 'next' },
    ],
  },
  {
    ref: 'DEMO-3003', from: 'Hamburg', to: 'Istanbul', goods: '14 pallets, machine parts', mode: 'Road',
    status: 'Delivered and signed for', progress: 1,
    events: [
      { when: 'Day 1', what: 'Collected', where: 'Hamburg', state: 'done' },
      { when: 'Day 4', what: 'Cleared the border', where: 'Kapıkule', state: 'done' },
      { when: 'Day 5', what: 'Delivered and signed for', where: 'Istanbul', state: 'done' },
    ],
  },
];

export const findShipment = (ref: string) =>
  shipments.find((s) => s.ref === ref.trim().toUpperCase());
