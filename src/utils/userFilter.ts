import { User } from '../types';

/**
 * Returns true if the record belongs to the given user (or if the user is an Admin).
 */
export function isOwnSalesRecord(
  user: User | null | undefined,
  salesPersonName?: string,
  salesPersonId?: string
): boolean {
  if (!user) return false;
  if (user.role === 'Admin') return true;

  const userId = (user.id || '').trim().toLowerCase();
  const userName = (user.userName || '').trim().toLowerCase();
  const recId = (salesPersonId || '').trim().toLowerCase();
  const recName = (salesPersonName || '').trim().toLowerCase();

  if (userId && recId && recId === userId) return true;
  if (userName && recName && recName === userName) return true;
  return false;
}
