import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { NavigationTab } from '../dashboard/DashboardContainer';
import { getIndianDateString, parseDDMMYYYYToDate } from '../../utils/dateUtils';
import {
  Search, X,
  Bell,
  LogOut,
  User,
  Menu,
  Sparkles,
  Sun,
  Moon,
  UserX
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

import { navItems } from './Sidebar';

interface HeaderProps {
  currentTab: NavigationTab;
  onTabChange: (tab: NavigationTab) => void;
  toggleSidebarMobile: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onTabChange, toggleSidebarMobile }) => {
  const { authState, logout, themeMode, toggleTheme, leaveRecords, refreshLeaves } = useAuth();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const searchDialog = React.useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState('');
  const matches = navItems.filter(item =>
    item.label.toLowerCase().includes(query.trim().toLowerCase())
  );
  const openSection = (id: NavigationTab) => {
    searchDialog.current?.close();
    onTabChange(id);
  };

  const user = authState.user;

  const userInitial = (user?.userName || 'U').charAt(0).toUpperCase();

  // Keep leave data fresh so "on leave today" notifications stay accurate
  useEffect(() => {
    refreshLeaves();
  }, []);

  // Sales department persons currently on approved leave for today's date
  const todayStr = getIndianDateString();
  const MS_PER_DAY = 24 * 60 * 60 * 1000;

  // Checks whether today falls inside a leave's date range. If the sheet's FROM/TO
  // span is wildly larger than the stated "Total No of leaves days" (a data-entry
  // typo in the TO date, e.g. wrong month), the range is capped to the stated
  // duration instead of trusting the raw TO date.
  const isOnLeaveToday = (l: typeof leaveRecords[number]): boolean => {
    const today = parseDDMMYYYYToDate(todayStr);
    const from = parseDDMMYYYYToDate(l.dateFrom);
    if (!today || !from) return false;

    let to = parseDDMMYYYYToDate(l.dateTo) || from;
    const spanDays = Math.round((to.getTime() - from.getTime()) / MS_PER_DAY) + 1;
    if (l.totalLeaveDays > 0 && spanDays > l.totalLeaveDays * 2 + 3) {
      to = new Date(from.getTime() + (Math.ceil(l.totalLeaveDays) - 1) * MS_PER_DAY);
    }

    return today >= from && today <= to;
  };

  const leaveNotifications = leaveRecords
    .filter(l => (l.department || '').trim().toLowerCase() === 'sales')
    .filter(l => (l.status || '').trim().toLowerCase() === 'approved')
    .filter(isOnLeaveToday)
    .map(l => ({
      id: `leave-${l.id}`,
      title: `${l.requestedBy} is on Leave Today`,
      desc: l.reason || `${l.department || 'Team'} · ${l.totalLeaveDays || ''} day(s) leave`,
      time: 'Today',
      icon: UserX,
      color: 'text-rose-400 bg-rose-950/40 border-rose-800/40',
    }));

  return (
    <header className="sticky shrink-0 top-0 z-30 h-16 bg-slate-900/90 backdrop-blur-xl border-b border-slate-800/80 px-4 md:px-6 flex items-center justify-between text-slate-100">
      {/* Left section: Mobile menu */}
      <div className="flex items-center gap-3">
        <button
          onClick={toggleSidebarMobile}
          className="lg:hidden p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          aria-label="Toggle Navigation Menu"
        >
          <Menu className="w-5 h-5" />
        </button>
      </div>

      {/* Right Section: Notifications, Theme Switcher & User Profile */}
      <div className="flex items-center gap-2 md:gap-3">
        <button aria-label="Search sections" aria-haspopup="dialog"
          className="p-2 rounded-xl text-slate-300 hover:bg-slate-800/80 flex justify-center items-center"
          onClick={() => {
            setShowNotifications(false);
            setShowProfileMenu(false);
            setQuery('');
            searchDialog.current?.showModal();
            searchDialog.current?.querySelector('input')?.focus();
          }}>
          <Search size={20} />
        </button>
        <dialog ref={searchDialog} aria-label="Search sections"
          className="mx-auto mt-[10dvh] w-[calc(100%-1.5rem)] max-w-md rounded-2xl bg-slate-900 text-slate-100 border border-slate-800 shadow-xl backdrop:bg-black/40"
          onClick={event => {
            if (event.target === event.currentTarget) event.currentTarget.close();
          }}>
          <div className="p-3">
            <div className="flex items-center gap-2 pl-2 border-b border-slate-800">
              <Search size={18} className="text-indigo-400" />
              <input type="search" aria-label="Search sections" placeholder="Search sections..."
                className="flex-1 min-w-0 bg-transparent py-3 outline-none"
                value={query} onChange={event => setQuery(event.target.value)}
                onKeyDown={event => {
                  if (event.key === 'Enter' && matches.length) openSection(matches[0].id);
                }} />
              <button aria-label="Close search" className="p-3" onClick={() => searchDialog.current?.close()}>
                <X size={18} />
              </button>
            </div>
            <div className="mt-1 max-h-[45dvh] overflow-y-auto">
              {matches.map(({ id, label, icon: Icon }) => (
                <button key={id} onClick={() => openSection(id)}
                  className="w-full flex gap-3 items-center p-3 rounded-xl hover:bg-indigo-500/10 text-sm">
                  <Icon size={17} className="text-indigo-400" />{label}
                </button>
              ))}
              {!matches.length && <p className="p-3 text-sm">No matching sections</p>}
            </div>
          </div>
        </dialog>
        {/* Theme Toggle Button */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800/80 transition-colors flex items-center gap-1.5 text-xs font-semibold"
          title={themeMode === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {themeMode === 'dark' ? (
            <>
              <Sun className="w-5 h-5 text-amber-400 animate-spin-slow" />
              <span className="hidden sm:inline text-amber-300">Light</span>
            </>
          ) : (
            <>
              <Moon className="w-5 h-5 text-indigo-400" />
              <span className="hidden sm:inline text-indigo-600 font-bold">Dark</span>
            </>
          )}
        </button>

        {/* Notifications Dropdown */}
        <div className="md:relative">
          <button
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowProfileMenu(false);
            }}
            className="relative p-2 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800/80 transition-colors"
            title="Notifications"
          >
            <Bell className="w-5 h-5" />
            {leaveNotifications.length > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-sky-400 ring-2 ring-slate-900" />
            )}
          </button>

          <AnimatePresence>
            {showNotifications && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                className="absolute right-3 md:right-0 mt-2 w-80 max-w-[calc(100vw-1.5rem)] max-h-[70dvh] overflow-y-auto bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-4 z-50 text-slate-200"
              >
                <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-800">
                  <h3 className="font-semibold text-sm text-white flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-sky-600" />
                    <span>Sales Team On Leave</span>
                  </h3>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-sky-950 text-sky-600 border border-sky-800">
                    {leaveNotifications.length} Active
                  </span>
                </div>

                <div className="space-y-2.5">
                  {leaveNotifications.length === 0 ? (
                    <p className="text-xs text-slate-500 text-center py-4">No notifications right now.</p>
                  ) : (
                    leaveNotifications.map((n) => {
                      const Icon = n.icon;
                      return (
                        <div
                          key={n.id}
                          className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800/80 hover:border-slate-700 transition-all flex items-start gap-2.5"
                        >
                          <div className={`p-1.5 rounded-lg border ${n.color} shrink-0 mt-0.5`}>
                            <Icon className="w-3.5 h-3.5" />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center justify-between">
                              <h4 className="text-xs font-semibold text-slate-100">{n.title}</h4>
                              <span className="text-[10px] text-slate-500">{n.time}</span>
                            </div>
                            <p className="text-[11px] text-slate-400 mt-0.5">{n.desc}</p>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* User Profile Menu */}
        <div className="relative">
          <button
            onClick={() => {
              setShowProfileMenu(!showProfileMenu);
              setShowNotifications(false);
            }}
            className="flex items-center gap-2.5 p-1.5 pr-3 rounded-2xl hover:bg-slate-800/80 transition-all border border-transparent hover:border-slate-800"
          >
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-sky-500 to-indigo-600 flex items-center justify-center text-white text-sm font-bold ring-2 ring-sky-500/30 shrink-0">
              {userInitial}
            </div>
            <div className="hidden md:block text-left leading-none">
              <div className="text-xs font-semibold text-white truncate max-w-[120px]">
                {user?.userName || 'User'}
              </div>
              <div className="text-[10px] text-sky-600 font-medium mt-0.5">
                {user?.role || 'Sales'}
              </div>
            </div>
          </button>

          <AnimatePresence>
            {showProfileMenu && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                className="absolute right-0 mt-2 w-64 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-4 z-50 text-slate-200"
              >
                <div className="flex items-center gap-3 pb-3 mb-3 border-b border-slate-800">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-500 to-indigo-600 flex items-center justify-center text-white text-base font-bold ring-2 ring-sky-500/40 shrink-0">
                    {userInitial}
                  </div>
                  <div className="overflow-hidden">
                    <h4 className="font-semibold text-sm text-white truncate">{user?.userName}</h4>
                    <p className="text-xs text-slate-400 truncate">ID: {user?.id}</p>
                    <span className="inline-block mt-1 text-[10px] px-2 py-0.5 rounded-full bg-sky-950 text-sky-600 border border-sky-800/60 font-medium">
                      Manager: {user?.manager}
                    </span>
                  </div>
                </div>

                <div className="space-y-1">
                  <button
                    onClick={() => {
                      onTabChange('profile');
                      setShowProfileMenu(false);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
                  >
                    <User className="w-4 h-4 text-sky-600" />
                    <span>My Profile & Security</span>
                  </button>

                  <button
                    onClick={() => {
                      logout();
                      setShowProfileMenu(false);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-rose-400 hover:bg-rose-950/40 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
};

