import type { User } from '../types';
import { APPS_SCRIPT_URL, deleteSheetRowByIndex, fetchSheetData } from './api';

export type Account = Omit<User, 'password' | 'role'> & { role: string };

async function readLogin() {
  const rows = await fetchSheetData('Login');
  if (!rows || String(rows[0]?.[0]).trim().toUpperCase() !== 'ID' ||
      String(rows[0]?.[1]).trim().toUpperCase() !== 'PASSWORD') {
    throw new Error('Could not read the Login sheet. Check the connection and headers.');
  }
  return rows.slice(1);
}

function account(row: unknown[]): Account {
  const [id, , userName, role, gmail, manager, crm, profileUrl] =
    Array.from({length: 8}, (_, i) => String(row[i] ?? '').trim());
  return { id, userName, role: /^admin$/i.test(role) ? 'Admin' : /^sales$/i.test(role) ? 'Sales' : role,
    gmail, manager, crm, profileUrl };
}

export async function listAccounts() {
  return (await readLogin()).map(account).filter(user => user.id);
}

export async function deleteAccount(target: Account, adminId: string) {
  const id = target.id.trim().toLowerCase();
  if (!id || !adminId.trim() || id === adminId.trim().toLowerCase()) {
    throw new Error('You cannot delete your own login ID.');
  }
  const rows = await readLogin();
  const matches = (row: unknown[]) => String(row[0] ?? '').trim().toLowerCase() === id;
  const found = rows.filter(matches);
  if (found.length !== 1 || JSON.stringify(account(found[0])) !== JSON.stringify(target)) {
    throw new Error('The account changed or the ID is duplicated. Refresh the user list before deleting.');
  }
  if (target.role === 'Admin' && !rows.some(row => !matches(row) && account(row).id && account(row).role === 'Admin')) {
    throw new Error('The last admin account cannot be deleted.');
  }
  const index = rows.indexOf(found[0]) + 2;
  const ok = await deleteSheetRowByIndex('Login', index);
  const updated = await readLogin();
  if (!ok || updated.some(matches)) {
    throw new Error('Deletion could not be confirmed. Refresh the user list before retrying.');
  }
  return updated.map(account).filter(user => user.id);
}

export async function saveAccount(user: Account, password: string, original: Account | null, adminId: string) {
  const rows = await readLogin();
  const matches = (row: unknown[]) => String(row[0] ?? '').trim().toLowerCase() === user.id.toLowerCase();
  const existing = rows.filter(matches);
  if (!original && existing.length) throw new Error('This ID is already in use.');
  if (original && (existing.length !== 1 || JSON.stringify(account(existing[0])) !== JSON.stringify(original))) {
    throw new Error('The Login sheet changed or has duplicate IDs. Refresh before editing.');
  }
  if (user.id.toLowerCase() === adminId.toLowerCase() && user.role !== 'Admin') {
    throw new Error('You cannot change your own admin role.');
  }
  const {id, userName, role, gmail, manager, crm, profileUrl} = user;
  const values = [id, password || existing[0]?.[1], userName, role, gmail, manager, crm, profileUrl];
  if (!id || !userName || !values[1]) throw new Error('ID, name and password are required.');
  if (values.some(value => String(value).trimStart().startsWith('='))) throw new Error('Fields cannot begin with =.');
  const body = new URLSearchParams({sheetName: 'Login', action: original ? 'update' : 'insert',
    rowData: JSON.stringify(values)});
  if (original) {
    body.set('id', id);
    body.set('rowIndex', String(rows.indexOf(existing[0]) + 2));
  }
  const failure = 'Save could not be verified. Refresh the list before retrying.';
  try {
    const res = await fetch(APPS_SCRIPT_URL, {method: 'POST', body});
    if (!res.ok) throw new Error();
    const updated = await readLogin();
    const saved = updated.filter(matches);
    if (saved.length !== 1 || !values.every((v,i) => String(saved[0][i] ?? '') === String(v))) throw new Error();
    return updated.map(account).filter(item => item.id);
  } catch {
    throw new Error(failure);
  }
}
