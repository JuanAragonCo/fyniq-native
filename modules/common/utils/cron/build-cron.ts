export function buildCron(days: number[], hours = 9, minutes = 0) {
  if (!days.length) throw new Error("Days is an empty array");

  function getDate(day: number) {
    const date = new Date();
    // Use a month containing all 31 days so February cannot roll a selection into March.
    if (day > new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()) {
      date.setMonth(date.getMonth() + 1, 1);
    }
    date.setDate(day);
    date.setHours(hours, minutes, 0 ,0);

    return {
      hh: date.getUTCHours(),
      mm: date.getUTCMinutes(),
      date: date.getUTCDate()
    }
  }

  const res = days.map(getDate);

  function cj(values: number[]) {
    const set = new Set(values);
    return Array.from(set).join(',');
  }

  const mm = cj(res.map(d => d.mm));
  const hh = cj(res.map(d => d.hh));
  const cronDays = cj(res.map(d => d.date));


  return `${mm} ${hh} ${cronDays} * *`;
}
