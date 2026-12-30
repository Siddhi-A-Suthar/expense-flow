// All dates are plain "YYYY-MM-DD" strings built from LOCAL parts -> no timezone shifts.
export const pad = (n) => String(n).padStart(2, '0');
export const toISO = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`; // m is 0-based
export const fromDate = (dt) => toISO(dt.getFullYear(), dt.getMonth(), dt.getDate());
export const todayISO = () => fromDate(new Date());
export const monthKey = (iso) => iso.slice(0, 7);
export const monthLabel = (key) =>
  new Date(`${key}-01T00:00`).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
export const formatDate = (iso) =>
  new Date(`${iso}T00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

// Leading nulls = empty cells before the 1st; Date(y, m+1, 0) = last day (handles 28/29/30/31 + leap years).
export function getMonthGrid(y, m) {
  const startDay = new Date(y, m, 1).getDay();
  const daysInMonth = new Date(y, m + 1, 0).getDate();
  return [
    ...Array(startDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => toISO(y, m, i + 1)),
  ];
}
