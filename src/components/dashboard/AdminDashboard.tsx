import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { getIndianDateString, convertDDMMYYYYToInputDate } from '../../utils/dateUtils';
import {
  Users,
  CalendarCheck,
  CheckCircle2,
  Clock,
  IndianRupee,
  Navigation,
  TrendingUp,
  FileText,
  CalendarDays,
  ArrowUpRight
} from 'lucide-react';
import { motion } from 'motion/react';
import { NavigationTab } from './DashboardContainer';

function indiaToday() {
  return new Date().toLocaleDateString('sv-SE', {timeZone: 'Asia/Kolkata'});
}

interface AdminDashboardProps {
  onNavigate: (tab: NavigationTab) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onNavigate }) => {
  const data = useAuth();
  const periods = ['Today', 'Yesterday', 'This Week', 'Custom Date'] as const;
  const [period, setPeriod] = React.useState<typeof periods[number]>('Today');
  const [today, setToday] = React.useState(indiaToday);
  const [custom, setCustom] = React.useState(today);

  React.useEffect(() => {
    const timer = window.setInterval(() => setToday(indiaToday()), 60000);
    return () => window.clearInterval(timer);
  }, []);

  const midnight = Date.parse(today);
  const offset = (days: number) => new Date(midnight + days * 86400000).toISOString().slice(0,10);
  const monday = -((new Date(midnight).getUTCDay() + 6) % 7);
  const start = period === 'Custom Date' ? custom : period === 'This Week' ? offset(monday)
    : period === 'Yesterday' ? offset(-1) : today;
  const end = period === 'This Week' ? offset(monday + 6) : start;
  function includesDate(value?: string) {
    const date = value?.trim().split(/[T ]/)[0];
    if (!date || !/^(?:\d{2}-\d{2}-\d{4}|\d{4}-\d{2}-\d{2})$/.test(date)) return false;
    const iso = convertDDMMYYYYToInputDate(date);
    return iso >= start && iso <= end;
  }
  const morningPlans = data.morningPlans.filter(p => includesDate(p.meetingDate));
  const eveningReports = data.eveningReports.filter(r => includesDate(r.meetingDate || r.submittedAt));
  const gpsRecords = data.gpsRecords.filter(r => includesDate(r.date));

  // Metrics calculations
  const totalPlans = morningPlans.length;
  const completedVisits = eveningReports.filter(r => r.status === 'Completed').length;
  const pendingPlans = morningPlans.filter(p => p.status === 'Pending').length;
  const followUps = eveningReports.filter(r => r.followUpDate).length;
  const totalOrderValue = eveningReports.reduce((acc, r) => acc + (r.expectedOrder || 0), 0);
  const activeGpsUsers = new Set(gpsRecords.map(r => r.salesPersonId)).size;

  const cards = [
    {
      title: period === "Today" ? "Today's Plans" : "Plans",
      value: totalPlans,
      icon: CalendarCheck,
      color: 'text-amber-400 bg-amber-500/10 border-amber-500/30',
      tab: 'morning_plan' as NavigationTab,
    },
    {
      title: period === "Today" ? "Today's Visits" : "Visits",
      value: eveningReports.length,
      icon: FileText,
      color: 'text-sky-600 bg-sky-500/10 border-sky-500/30',
      tab: 'evening_report' as NavigationTab,
    },
    {
      title: 'Completed Visits',
      value: completedVisits,
      icon: CheckCircle2,
      color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
      tab: 'evening_report' as NavigationTab,
    },
    {
      title: 'Pending Visits',
      value: pendingPlans,
      icon: Clock,
      color: 'text-rose-400 bg-rose-500/10 border-rose-500/30',
      tab: 'morning_plan' as NavigationTab,
    },
    {
      title: 'Follow-ups Scheduled',
      value: followUps,
      icon: TrendingUp,
      color: 'text-purple-400 bg-purple-500/10 border-purple-500/30',
      tab: 'reports' as NavigationTab,
    },
    {
      title: 'Expected Orders',
      value: `₹${(totalOrderValue || 0).toLocaleString('en-IN')}`,
      icon: IndianRupee,
      color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
      tab: 'analytics' as NavigationTab,
    },
    {
      title: 'GPS Active Users',
      value: activeGpsUsers,
      icon: Navigation,
      color: 'text-teal-400 bg-teal-500/10 border-teal-500/30',
      tab: 'gps_tracking' as NavigationTab,
    },
  ];

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Title */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight">Executive Control Panel</h1>
          <p className="text-xs text-slate-400 mt-1">
            {getIndianDateString(start)}{end !== start && ' to ' + getIndianDateString(end)} (IST)
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div role="group" aria-label="Dashboard period" className="grid grid-cols-2 sm:flex gap-1 p-1 rounded-xl bg-slate-900 border border-slate-800">
            {periods.map(item => (
              <button key={item} aria-pressed={period === item} onClick={() => setPeriod(item)}
                className="px-3 py-2 rounded-lg text-xs font-semibold text-slate-400 hover:bg-indigo-500/10 aria-pressed:bg-indigo-500/10 aria-pressed:text-indigo-400 aria-pressed:ring-1 aria-pressed:ring-indigo-400">
                {item}
              </button>
            ))}
          </div>
          {period === 'Custom Date' && (
            <label className="flex items-center gap-2 rounded-xl bg-slate-900 border border-slate-800 px-3">
              <CalendarDays size={17} className="text-indigo-400"/>
              <input type="date" aria-label="Dashboard date" value={custom}
                onChange={event => setCustom(event.target.value || today)}
                className="bg-transparent py-2 text-sm text-white"/>
            </label>
          )}
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
        {cards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <motion.button type="button"
              key={idx}
              whileHover={{ y: -2 }}
              onClick={() => onNavigate(card.tab)}
              className="min-w-0 text-left p-3 sm:p-5 max-sm:last:col-span-2 active:scale-[0.98] rounded-2xl bg-slate-900 border border-slate-800 hover:border-slate-700 transition-all cursor-pointer group space-y-1.5 sm:space-y-3"
            >
              <div className="flex items-center justify-between">
                <div className={`p-1.5 sm:p-2.5 rounded-xl border ${card.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-slate-300 transition-colors" />
              </div>

              <div>
                <span className="text-xs font-medium text-slate-400">{card.title}</span>
                <div className="text-xl sm:text-2xl [overflow-wrap:anywhere] font-bold text-white mt-0.5 tracking-tight">
                  {card.value}
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Active Team Today Table */}
      <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
        <h2 className="font-bold text-sm text-white flex items-center gap-2">
          <Users className="w-4 h-4 text-sky-600" />
          <span>Recent Field Activity Feed</span>
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-xs text-slate-300">
            <thead className="text-[11px] uppercase tracking-wider text-slate-400 bg-slate-950/80 border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Sales Rep</th>
                <th className="py-3 px-4">Party / Client</th>
                <th className="py-3 px-4">Meeting Date</th>
                <th className="py-3 px-4">City</th>
                <th className="py-3 px-4">Business Goal</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {!morningPlans.length && <tr>
                <td colSpan={6} className="py-8 text-center text-slate-400">No plans for this period.</td>
              </tr>}
              {morningPlans.map((p) => (
                <tr key={p.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-3 px-4 font-semibold text-white">{p.salesPersonName}</td>
                  <td className="py-3 px-4">{p.partyName}</td>
                  <td className="py-3 px-4">{getIndianDateString(p.meetingDate)}</td>
                  <td className="py-3 px-4">{p.city}</td>
                  <td className="py-3 px-4 font-bold text-emerald-400">
                    ₹{(p.expectedBusiness || 0).toLocaleString('en-IN')}
                  </td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-950 text-amber-300 border border-amber-800">
                      {p.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
