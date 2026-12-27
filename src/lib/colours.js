import { fdmColours, resinColours } from '@/data/site';

const CHK = 'repeating-conic-gradient(#d9d9d9 0 25%,#fff 0 50%) 0 0/12px 12px';
const EXTRA = { Clear: CHK, Amber: '#e0a030', 'Dark Grey': '#4a4e57', Purple: '#6f3fc0' };

// colour name -> CSS background, built from the colour data
export const colourMap = (() => {
  const m = { ...EXTRA };
  [fdmColours, resinColours].forEach((d) => d.groups.forEach((g) => g.items.forEach(([n, c]) => { if (!(n in m)) m[n] = c; })));
  return m;
})();
