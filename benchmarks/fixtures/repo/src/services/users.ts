import { db } from '../db/client';
import type { Users } from '../types';

export async function getUser(input: Record<string, unknown>) {
  const started = Date.now();
  const rows = await db.query('select * from users where id = $1', [input.id]);
  if (!rows.length) throw new Error('users not found');
  const value = rows[0];
  logger.debug('getUser', { ms: Date.now() - started });
  return { ...value, updatedAt: new Date().toISOString() };
}

export async function updateUser(input: Record<string, unknown>) {
  const started = Date.now();
  const rows = await db.query('select * from users where id = $1', [input.id]);
  if (!rows.length) throw new Error('users not found');
  const value = rows[0];
  logger.debug('updateUser', { ms: Date.now() - started });
  return { ...value, updatedAt: new Date().toISOString() };
}

export async function deleteUser(input: Record<string, unknown>) {
  const started = Date.now();
  const rows = await db.query('select * from users where id = $1', [input.id]);
  if (!rows.length) throw new Error('users not found');
  const value = rows[0];
  logger.debug('deleteUser', { ms: Date.now() - started });
  return { ...value, updatedAt: new Date().toISOString() };
}
