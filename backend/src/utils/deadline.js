export function startOfUtcDay(date = new Date()) {
  const day = new Date(date);
  day.setUTCHours(0, 0, 0, 0);
  return day;
}

export function isDeadlinePast(deadline, now = new Date()) {
  return startOfUtcDay(deadline).getTime() < startOfUtcDay(now).getTime();
}
