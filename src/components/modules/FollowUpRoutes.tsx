import React, { useMemo, useState } from 'react';
import { MapPin, Route } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { followUpStops } from '../../utils/followUpGPS';

const timeFormat = new Intl.DateTimeFormat('en-IN', {
  timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit', second: '2-digit',
});
const directions = (points: string[]) => 'https://www.google.com/maps/dir/' + points.join('/');
const field = 'block mt-1 p-3 w-full bg-slate-950 border border-slate-700 rounded-xl';

export function FollowUpRoutes() {
  const {morningPlans} = useAuth();
  const stops = useMemo(() => followUpStops(morningPlans), [morningPlans]);
  const [owner, setOwner] = useState('');
  const [day, setDay] = useState('');
  const owners = [...new Set<string>(stops.map(s => s.owner))];
  const selected = owners.includes(owner) ? owner : stops.at(-1)?.owner || '';
  const personal = stops.filter(s => s.owner === selected);
  const days = [...new Set<string>(personal.map(s => s.day))].reverse();
  const selectedDay = days.includes(day) ? day : days[0];
  const route = personal.filter(s => s.day === selectedDay);
  const missing = morningPlans.filter(p => !p.location).length;

  return <section className="p-5 rounded-2xl border border-slate-800 bg-slate-900 space-y-5 text-sm">
    <div>
      <h2 className="text-lg font-bold text-white">Morning Follow Up Route</h2>
      <p className="text-slate-400">Points come from the submitting device at save time (IST). Company addresses are entered separately.</p>
    </div>
    {!stops.length ? <p className="p-4 bg-slate-950 rounded-xl">No recorded stops yet. Allow location when submitting a Morning Follow Up.</p> :
    <>
      <div className="grid gap-3 sm:grid-cols-2">
        <label>Submitted by (Login ID)
          <select className={field} value={selected} onChange={e => {setOwner(e.target.value); setDay('');}}>
            {owners.map(name => <option key={name}>{name}</option>)}
          </select>
        </label>
        <label>Location date
          <select className={field} value={selectedDay} onChange={e => setDay(e.target.value)}>
            {days.map(d => <option key={d} value={d}>{d.split('-').reverse().join('-')}</option>)}
          </select>
        </label>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <strong>{route.length} recorded {route.length === 1 ? 'stop' : 'stops'}</strong>
        {route.length > 1 && route.length <= 10 &&
          <a className="flex items-center gap-2 text-sky-600 font-bold underline" target="_blank" rel="noreferrer"
             href={directions(route.map(s => s.point))}><Route size={18}/>Open route in Google Maps</a>}
      </div>
      <p className="text-xs text-slate-400">{route.length === 1 ? 'A second submission on this date will add the next stop.' :
        'Maps suggests roads between stops. The actual path between submissions is unknown.'}</p>
      <ol className="ml-4 border-l-2 border-indigo-400">
        {route.map((stop,i) => <li className="relative pl-7 pb-5 last:pb-0" key={stop.time + stop.point}>
          <span className="absolute -left-[17px] grid place-items-center rounded-full w-8 h-8 bg-indigo-600 font-bold" style={{color:'white'}}>{i+1}</span>
          <div className="rounded-xl bg-slate-950 p-4 space-y-2 [overflow-wrap:anywhere]">
            <strong>{i === 0 ? 'Start' : i === route.length-1 ? 'Last stop' : 'Stop'} · {timeFormat.format(new Date(stop.time))} IST</strong>
            {stop.entries[0].gpsAddress && <p>GPS address: {stop.entries[0].gpsAddress}</p>}
            {stop.entries.map(entry => <div key={entry.id}>
              <p className="font-semibold">{entry.partyName} · {entry.salesPersonName}</p>
              {entry.address && !entry.address.endsWith('(Captured)') && <p className="text-xs text-slate-400">Entered address: {entry.address}</p>}
            </div>)}
            <a className="flex flex-wrap items-center gap-1 text-sky-600 font-semibold" target="_blank" rel="noreferrer"
              href={'https://www.google.com/maps?q='+stop.point}><MapPin size={16}/>{stop.point} {stop.accuracy != null && '(+/- '+stop.accuracy+' m)'}</a>
            {i > 0 && <a className="inline-block underline text-indigo-400" target="_blank" rel="noreferrer"
              href={directions([route[i-1].point,stop.point])}>Directions from stop {i} to {i+1}</a>}
          </div>
        </li>)}
      </ol>
    </>}
    {route.some(stop => stop.entries[0].gpsAddress) && <a className="block text-xs text-slate-400 underline" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">Address data &copy; OpenStreetMap contributors</a>}
    {!!missing && <p className="text-xs text-slate-400">Across all dates, {missing} entries have no saved location.</p>}
  </section>;
}
