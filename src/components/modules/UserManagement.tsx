import React, { useEffect, useState } from 'react';
import { UserPlus, RefreshCw, Pencil, Search, X, CheckCircle2, Trash2 } from 'lucide-react';
import { deleteAccount, listAccounts, saveAccount, type Account } from '../../services/accounts';

const fields = [
  ['userName','User name','text'],
  ['gmail','Gmail','email'], ['manager','Manager','text'],
  ['crm','CRM','text'], ['profileUrl','Profile URL','url'],

] as const;
const input = 'w-full rounded-xl bg-slate-950 border border-slate-800 p-3 text-sm text-white';
const primary = 'inline-flex justify-center items-center gap-1 rounded-xl bg-indigo-600 px-4 py-3 text-white font-semibold disabled:opacity-50';

export function UserManagement({adminId}: {adminId: string}) {
  const [role, setRole] = useState('All');
  const [users, setUsers] = useState<Account[]>([]);
  const [editing, setEditing] = useState<Account | null | undefined>(undefined);
  const [busy, setBusy] = useState(true);
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  async function refresh() {
    setBusy(true);
    setNotice('');
    setError('');
    try { setUsers(await listAccounts()); }
    catch { setError('Could not load Login sheet. Check the connection and refresh.'); }
    finally { setBusy(false); }
  }
  useEffect(() => { void refresh(); }, []);

  function open(user?: Account | null) {
    setEditing(user);
    setNotice('');
    setError('');
  }

  async function removeUser(user: Account) {
    if (busy || !window.confirm(
      `Delete login ID "${user.id}" for ${user.userName}?\n\nThis removes the account from the Login sheet. Existing sales reports will remain. This cannot be undone here.`
    )) return;
    setBusy(true);
    setNotice('');
    setError('');
    try {
      setUsers(await deleteAccount(user, adminId));
      setNotice(`Login ID ${user.id} deleted.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete user.');
    } finally {
      setBusy(false);
    }
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || editing === undefined) return;
    const data = new FormData(event.currentTarget);
    const get = (key: string) => String(data.get(key) ?? '').trim();
    if (data.get('password') !== data.get('confirm')) {
      setError('Passwords do not match.');
      return;
    }
    const user = { id: get('id'), userName: get('userName'), gmail: get('gmail'),
      manager: get('manager'), crm: get('crm'), profileUrl: get('profileUrl'), role: get('role') };
    setBusy(true);
    setError('');
    try {
      setUsers(await saveAccount(user, get('password'), editing, adminId));
      setNotice(editing ? 'User updated.' : 'Login ID created for ' + user.userName + '.'); setRole('All');
      setEditing(undefined);
      setQuery('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save user.');
    } finally { setBusy(false); }
  }

  const filtered = users.filter(user => (role === 'All' || user.role === role) &&
    [user.id,user.userName,user.gmail,user.role].some(value => value.toLowerCase().includes(query.trim().toLowerCase())));
  const columns = 'grid items-center gap-3 md:grid-cols-[1.4fr_1fr_1.5fr_6rem_12rem]';
  const feedback = error && <p role="alert" className="rounded-xl p-3 bg-rose-500/10 text-rose-400">{error}</p>;

  if (editing !== undefined) return <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6 text-sm">
    <div className="flex items-center justify-between border-b border-slate-800 pb-4">
      <h2 className="flex items-center gap-2 font-bold text-lg text-white"><UserPlus size={20} className="text-indigo-400"/>{editing ? 'Edit User' : 'Create New ID'}</h2>
      <button disabled={busy} aria-label="Close form" className="p-2" onClick={() => open()}><X size={18}/></button>
    </div>
    <form onSubmit={submit}>
      <fieldset disabled={busy} className="grid gap-5 py-5 lg:grid-cols-[1fr_1.2fr]">
        <div className="space-y-4">
          <h3 className="font-bold text-indigo-400">Login details</h3>
          <div className="grid sm:grid-cols-2 gap-4">
            <label>Login ID *
              <input required readOnly={!!editing} autoFocus={!editing} name="id" autoComplete="off"
                className={input+' mt-1'} placeholder="e.g. SALES01" defaultValue={editing?.id}/>
            </label>
            <label>Role *
              <select className={input+' mt-1'} name="role" defaultValue={editing?.role || 'Sales'}>
                {editing?.id.toLowerCase() !== adminId.toLowerCase() && <option>Sales</option>}
                <option>Admin</option>
                {editing?.role && !['Admin','Sales'].includes(editing.role) && <option>{editing.role}</option>}
              </select>
            </label>
            {['password','confirm'].map(key => <label key={key}>
              {key === 'confirm' ? 'Confirm password' : 'Password'}{!editing && ' *'}
              <input name={key} type="password" required={!editing} autoComplete="new-password" className={input+' mt-1'}/>
            </label>)}
          </div>
          <p className="text-xs text-slate-400">{editing ? 'Leave both password fields blank to keep the current password.' : 'Use a unique login ID. Choose Sales for field staff or Admin for full access.'}</p>
        </div>
        <div className="space-y-4 lg:border-l lg:border-slate-800 lg:pl-6">
          <h3 className="font-bold text-indigo-400">User profile</h3>
          <div className="grid sm:grid-cols-2 gap-4">
            {fields.map(([key,label,type]) =>
              <label key={key} className={key === 'profileUrl' ? 'sm:col-span-2' : ''}>
                {label}{key === 'userName' && ' *'}
                <input type={type} name={key} required={key === 'userName'} className={input+' mt-1'} defaultValue={editing?.[key]}/>
              </label>)}
          </div>
        </div>
      </fieldset>
      {feedback}
      <div className="flex justify-end gap-3 border-t border-slate-800 mt-3 pt-4">
        <button type="button" disabled={busy} onClick={() => open()} className="p-3">Cancel</button>
        <button disabled={busy} className={primary}>{busy ? 'Saving...' : editing ? 'Save Changes' : 'Create ID'}</button>
      </div>
    </form>
  </section>;

  return <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6 space-y-5 text-sm">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 className="font-bold text-lg text-white">Users <span className="rounded-full px-2 py-1 text-xs bg-indigo-500/10 text-indigo-400">{users.length}</span></h2>
      <button onClick={() => open(null)} disabled={busy} className={primary}><UserPlus size={17}/>Create New ID</button>
    </div>
    {notice && <p role="status" className="flex gap-2 items-center rounded-xl p-3 bg-emerald-500/10 text-emerald-400"><CheckCircle2 size={17}/>{notice}</p>}
    {feedback}
    <div className="flex flex-wrap items-center gap-3">
      <div className="relative grow basis-60">
        <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/>
        <input type="search" className={input+' pl-10'} aria-label="Search users" placeholder="Search by name, ID or email" value={query} onChange={e => setQuery(e.target.value)}/>
      </div>
      <select aria-label="Filter by role" className="grow sm:grow-0 p-3 rounded-xl bg-slate-950 border border-slate-800" value={role} onChange={e => setRole(e.target.value)}>
        <option value="All">All roles</option><option>Admin</option><option>Sales</option>
      </select>
      <button aria-label="Refresh users" disabled={busy} onClick={refresh} className="p-3 rounded-xl border border-slate-800 text-slate-400"><RefreshCw size={17} className={busy ? 'animate-spin' : ''}/></button>
    </div>
    {busy ? <p>Loading users...</p> : <div className="space-y-3 md:space-y-0">
      <div className={columns+' hidden md:grid rounded-xl bg-slate-950 px-4 py-3 text-xs text-slate-400 font-semibold'}>
        <span>User</span><span>Login ID</span><span>Email</span><span>Role</span><span>Action</span>
      </div>
      {filtered.map((user,i) => <div key={user.id+i} className={columns+' grid-cols-[1fr_auto] rounded-xl border md:border-0 md:border-b md:rounded-none border-slate-800 p-4 [overflow-wrap:anywhere]'}>
        <div className="flex items-center gap-3 font-semibold text-white">
          <span className="grid place-items-center shrink-0 size-10 rounded-full bg-indigo-500/10 text-indigo-400">{(user.userName || user.id).slice(0,2).toUpperCase()}</span>
          {user.userName || user.id}
        </div>
        <span className="col-span-2 md:col-span-1 text-slate-300"><span className="md:hidden">Login ID: </span>{user.id}</span>
        <span className="col-span-2 md:col-span-1 text-slate-400">{user.gmail || 'No email'}</span>
        <span className={'row-start-1 col-start-2 md:row-auto md:col-auto justify-self-start text-xs font-bold rounded-full px-3 py-1 '+(user.role === 'Admin' ? 'bg-indigo-500/10 text-indigo-400' : 'bg-emerald-500/10 text-emerald-400')}>{user.role}</span>
        <div className="col-span-2 md:col-span-1 flex gap-2">
          <button onClick={() => open(user)} className="flex flex-1 justify-center items-center gap-1 p-2 rounded-lg text-indigo-400 font-semibold border border-indigo-500/20 hover:bg-indigo-500/10"><Pencil size={15}/>Edit</button>
          <button onClick={() => removeUser(user)} aria-label={`Delete login ID ${user.id}`}
            disabled={user.id.toLowerCase() === adminId.trim().toLowerCase()}
            className="flex flex-1 justify-center items-center gap-1 p-2 rounded-lg text-rose-400 font-semibold border border-rose-500/20 hover:bg-rose-500/10 disabled:opacity-40 disabled:cursor-not-allowed">
            <Trash2 size={15}/>Delete
          </button>
        </div>
      </div>)}
      {!filtered.length && !error && <p className="text-center p-6 text-slate-400">No users found.</p>}
    </div>}
  </section>;
}
