import React, { useState } from 'react';
import { Settings, Users, Palette, Sun, Moon } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { UserManagement } from './UserManagement';

export function SettingsModule() {
  const { authState, themeMode, toggleTheme } = useAuth();
  const admin = authState.user?.role === 'Admin' ? authState.user : null;
  const [appearance, setAppearance] = useState(!admin);
  const tab = 'flex items-center justify-center gap-2 px-2 sm:px-4 py-3 font-semibold text-xs border-b-2 border-transparent text-slate-400 aria-pressed:border-indigo-500 aria-pressed:text-indigo-400';
  return <div className="w-full space-y-5">
    <div className="rounded-2xl bg-slate-900 border border-slate-800 px-4 sm:px-6">
      <div className="flex items-center gap-4 py-5">
        <div className="rounded-2xl bg-indigo-500/10 text-indigo-400 p-3"><Settings size={24}/></div>
        <div>
          <h1 className="text-xl font-bold text-white">Settings</h1>
          <p className="text-xs text-slate-400">{admin ? 'Manage login IDs, user roles and appearance.' : 'Choose your display theme.'}</p>
        </div>
      </div>
      {admin && <div className="flex gap-1 sm:gap-4 border-t border-slate-800">
        <button className={tab} aria-pressed={!appearance} onClick={() => setAppearance(false)}><Users size={17}/>User Management</button>
        <button className={tab} aria-pressed={appearance} onClick={() => setAppearance(true)}><Palette size={17}/>Appearance</button>
      </div>}
    </div>
    {admin && !appearance ? <UserManagement adminId={admin.id}/> :
      <section className="rounded-2xl bg-slate-900 border border-slate-800 p-6">
        <h2 className="font-bold text-white mb-4">Color theme</h2>
        <div className="grid grid-cols-2 gap-4 max-w-lg">
          {(['light','dark'] as const).map(mode => <button key={mode}
            aria-pressed={themeMode === mode} onClick={() => mode !== themeMode && toggleTheme()}
            className="flex items-center justify-center gap-2 capitalize border border-slate-700 rounded-xl p-5 font-semibold aria-pressed:ring-2 aria-pressed:ring-indigo-500 aria-pressed:bg-indigo-500/10">
            {mode === 'light' ? <Sun size={20}/> : <Moon size={20}/>}{mode}
          </button>)}
        </div>
      </section>}
  </div>;
}
