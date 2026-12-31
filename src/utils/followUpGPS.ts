import type { MorningPlan } from '../types';

// Column G keeps the coordinates readable and travels with the row on edits.
export function readLocation(value: unknown): Partial<MorningPlan> {
  const location = String(value ?? '').trim();
  if (!location) return {};
  const [pair, timestamp, accuracy, ...owner] = location.split(' | ');
  const coords = pair.match(/^(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)$/);
  if (!coords || Math.abs(+coords[1]) > 90 || Math.abs(+coords[2]) > 180) return { location };
  return {
    location, latitude: +coords[1], longitude: +coords[2],
    capturedAt: Number.isFinite(Date.parse(timestamp)) ? timestamp : undefined,
    capturedBy: owner.join(' | '),
    accuracy: /^\d+m$/.test(accuracy) ? parseInt(accuracy, 10) : undefined,
  };
}

export function captureDay(timestamp: string) {
  return new Intl.DateTimeFormat('en-CA', {timeZone: 'Asia/Kolkata', year:'numeric', month:'2-digit', day:'2-digit'})
    .format(new Date(timestamp));
}

export function followUpStops(plans: MorningPlan[]) {
  const stops = new Map<string, {
    owner: string; day: string; time: string; point: string; accuracy?: number; entries: MorningPlan[];
  }>();
  for (const plan of plans) {
    const {latitude, longitude, capturedAt, capturedBy, accuracy} = readLocation(plan.location);
    if (latitude == null || longitude == null || !capturedAt || !capturedBy) continue;
    const point = [latitude, longitude].join(',');
    const key = JSON.stringify([capturedBy, capturedAt, point]);
    const stop = stops.get(key) ?? {owner: capturedBy, day: captureDay(capturedAt), time: capturedAt,
      point, accuracy, entries: [] as MorningPlan[]};
    stop.entries.push(plan);
    stops.set(key, stop);
  }
  return Array.from(stops.values()).sort((a,b) => Date.parse(a.time) - Date.parse(b.time));
}
