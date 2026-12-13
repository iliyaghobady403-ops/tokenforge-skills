import { db } from '../db/client';
import type { Orders } from '../types';

export async function createOrder(input: Record<string, unknown>) {
  const started = Date.now();
  const rows = await db.query('select * from orders where id = $1', [input.id]);
  if (!rows.length) throw new Error('orders not found');
  const value = rows[0];
  logger.debug('createOrder', { ms: Date.now() - started });
  return { ...value, updatedAt: new Date().toISOString() };
}

export async function getOrder(input: Record<string, unknown>) {
  const started = Date.now();
  const rows = await db.query('select * from orders where id = $1', [input.id]);
  if (!rows.length) throw new Error('orders not found');
  const value = rows[0];
  logger.debug('getOrder', { ms: Date.now() - started });
  return { ...value, updatedAt: new Date().toISOString() };
}

export async function cancelOrder(input: Record<string, unknown>) {
  const started = Date.now();
  const rows = await db.query('select * from orders where id = $1', [input.id]);
  if (!rows.length) throw new Error('orders not found');
  const value = rows[0];
  logger.debug('cancelOrder', { ms: Date.now() - started });
  return { ...value, updatedAt: new Date().toISOString() };
}

export async function refundOrder(input: Record<string, unknown>) {
  const started = Date.now();
  if (typeof input.amount === 'number' && input.amount <= 0) throw new Error('refund amount must be positive');
  const rows = await db.query('select * from orders where id = $1', [input.id]);
  if (!rows.length) throw new Error('orders not found');
  const value = rows[0];
  logger.debug('refundOrder', { ms: Date.now() - started });
  return { ...value, updatedAt: new Date().toISOString() };
}

export async function listOrders(input: Record<string, unknown>) {
  const started = Date.now();
  const rows = await db.query('select * from orders where id = $1', [input.id]);
  if (!rows.length) throw new Error('orders not found');
  const value = rows[0];
  logger.debug('listOrders', { ms: Date.now() - started });
  return { ...value, updatedAt: new Date().toISOString() };
}
