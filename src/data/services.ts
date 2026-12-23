// The services on offer. Times and limits are typical planning figures.
export interface Service {
  id: 'road' | 'sea' | 'air' | 'rail' | 'warehouse' | 'customs';
  name: string;
  summary: string;
  bestFor: string;
  typicalTime: string;
  typicalLoad: string;
  detail: string;
  includes: string[];
}

export const services: Service[] = [
  {
    id: 'road', name: 'Road freight',
    summary: 'Full and part loads, collected and delivered by appointment.',
    bestFor: 'Anything within one continent', typicalTime: '1 to 7 days', typicalLoad: '1 pallet to 24 tonnes',
    detail: 'Take a whole trailer, or pay only for the floor space you use and share the rest. Part loads are planned so your pallets are handled as few times as possible.',
    includes: ['Full and part loads', 'Tail-lift delivery where there is no dock', 'Temperature-controlled trailers', 'Photo and signature on delivery'],
  },
  {
    id: 'sea', name: 'Sea freight',
    summary: 'Full containers, or shared ones when you have less to send.',
    bestFor: 'Heavy or bulky goods with time to spare', typicalTime: '2 to 7 weeks', typicalLoad: '2 pallets to many containers',
    detail: 'The lowest cost per tonne over long distances. Under about 13 cubic metres a shared container usually costs less; above that, a container of your own is often cheaper and quicker to release.',
    includes: ['20 ft, 40 ft and high-cube containers', 'Shared containers for small loads', 'Refrigerated and open-top equipment', 'Suez or Cape routing, your choice'],
  },
  {
    id: 'air', name: 'Air freight',
    summary: 'For cargo that is urgent, valuable or perishable.',
    bestFor: 'Urgent, high-value or short-life goods', typicalTime: '2 to 6 days', typicalLoad: '45 kg to 5 tonnes',
    detail: 'Airlines charge by weight or by volume, whichever is greater: one cubic metre counts as at least 167 kg. We work out both before you book, and tell you when tighter packing would cut the bill.',
    includes: ['Next available and economy flights', 'Airport to airport or door to door', 'Dangerous goods paperwork', 'Sea and air combined, to split cost and time'],
  },
  {
    id: 'rail', name: 'Rail freight',
    summary: 'Containers moved inland, or overland between regions.',
    bestFor: 'Steady volumes over long inland routes', typicalTime: '2 days to 3 weeks', typicalLoad: '1 container upwards',
    detail: 'Rail suits regular container flows between a port and an inland terminal. We arrange the short truck journeys at each end, so you still deal with one booking.',
    includes: ['Port to inland terminal', 'Truck collection and delivery at both ends', 'Fixed weekly space for regular shippers', 'Heavier containers than road limits allow'],
  },
  {
    id: 'warehouse', name: 'Warehousing',
    summary: 'Storage, picking and packing close to your customers.',
    bestFor: 'Stock that sells from more than one place', typicalTime: 'By the week or longer', typicalLoad: '10 pallets upwards',
    detail: 'Goods are counted in, stored and sent out as orders arrive. You can see stock levels at any time, and pay for the pallets you hold, not for empty racking.',
    includes: ['Pallet and shelf storage', 'Order picking, packing and labelling', 'Returns checked and restocked', 'Container unloading'],
  },
  {
    id: 'customs', name: 'Customs clearance',
    summary: 'Declarations, duty and permits handled before arrival.',
    bestFor: 'Every shipment that crosses a border', typicalTime: 'Filed before arrival', typicalLoad: 'Any size',
    detail: 'Most customs delays come from a vague description or a wrong tariff code. We check both against the invoice first, and give you the duty and tax figure before the goods leave.',
    includes: ['Import and export declarations', 'Tariff code checks', 'Duty and tax estimates', 'Certificates of origin'],
  },
];

/** Usual floor capacity of each container, in pallets of one size. */
export const containers = [
  { id: '20', name: '20 ft container', length: 5.9, euro: 11, standard: 10, volume: 33 },
  { id: '40', name: '40 ft container', length: 12.03, euro: 24, standard: 21, volume: 67 },
];
