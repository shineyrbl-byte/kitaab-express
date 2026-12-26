// Every page is 2 km of track. Distances are rounded.
export const KM_PER_PAGE = 2;
export const STOPS = [['New Delhi', 0], ['Mathura', 140], ['Agra', 195], ['Gwalior', 310], ['Jhansi', 410], ['Bhopal', 700], ['Nagpur', 1090], ['Balharshah', 1300], ['Vijayawada', 1750], ['Chennai', 2180], ['Tiruchirappalli', 2520], ['Madurai', 2670], ['Kanyakumari', 2910]];
export const TOTAL = STOPS.at(-1)[1];
export const GAPS = [1, 3, 7, 21, 60]; // days until a note comes back
export const dayOf = (d = new Date()) => Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000);
export const fresh = () => ({ notes: [], next: 1 });
export function read(state, { book, pages, note, day }) {
  const n = Math.floor(Number(pages)), b = String(book ?? '').trim();
  if (!b) throw new Error('Which book was it?');
  if (!(n >= 1 && n <= 1000)) throw new Error('Pages should be between 1 and 1000.');
  return { next: state.next + 1, notes: [...state.notes, { id: state.next, book: b.slice(0, 80), pages: n, text: String(note ?? '').trim().slice(0, 240), day, box: 0, due: day + GAPS[0] }] };
}
export const pages = (s) => s.notes.reduce((n, x) => n + x.pages, 0);
export function journey(s) {
  const all = pages(s) * KM_PER_PAGE, trips = Math.floor(all / TOTAL), km = all % TOTAL, i = STOPS.findLastIndex(([, k]) => k <= km);
  return { km, trips, at: STOPS[i][0], next: STOPS[i + 1][0], pagesLeft: Math.ceil((STOPS[i + 1][1] - km) / KM_PER_PAGE), share: km / TOTAL };
}
export const due = (s, day) => s.notes.filter((n) => n.text && n.due <= day).sort((a, b) => a.due - b.due);
export const review = (s, id, ok, day) => ({ ...s, notes: s.notes.map((n) => { if (n.id !== id) return n; const box = ok ? Math.min(n.box + 1, GAPS.length - 1) : 0; return { ...n, box, due: day + GAPS[box] }; }) });
export function streak(s, day) {
  const days = new Set(s.notes.map((n) => n.day)); let d = days.has(day) ? day : day - 1, n = 0;
  while (days.has(d)) { n++; d--; } return n;
}
