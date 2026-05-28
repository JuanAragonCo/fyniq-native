export function buildCron(days: number[], hours = 9, minutes = 0) {
  if (!days.length) throw new Error("Days is an empty array");

  function getDate(day: number) {
    let date = new Date()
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
