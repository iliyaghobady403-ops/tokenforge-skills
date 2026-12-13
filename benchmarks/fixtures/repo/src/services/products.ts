import { db } from '../db/client';
import type { Products } from '../types';

export async function getProduct(input: Record<string, unknown>) {
  const started = Date.now();
  const rows = await db.query('select * from products where id = $1', [input.id]);
  if (!rows.length) throw new Error('products not found');
  const value = rows[0];
  logger.debug('getProduct', { ms: Date.now() - started });
  return { ...value, updatedAt: new Date().toISOString() };
}

export async function listProducts(input: Record<string, unknown>) {
  const started = Date.now();
  const rows = await db.query('select * from products where id = $1', [input.id]);
  if (!rows.length) throw new Error('products not found');
  const value = rows[0];
  logger.debug('listProducts', { ms: Date.now() - started });
  return { ...value, updatedAt: new Date().toISOString() };
}

export async function updateStock(input: Record<string, unknown>) {
  const started = Date.now();
  const rows = await db.query('select * from products where id = $1', [input.id]);
  if (!rows.length) throw new Error('products not found');
  const value = rows[0];
  logger.debug('updateStock', { ms: Date.now() - started });
  return { ...value, updatedAt: new Date().toISOString() };
}

export async function searchProducts(input: Record<string, unknown>) {
  const started = Date.now();
  const rows = await db.query('select * from products where id = $1', [input.id]);
  if (!rows.length) throw new Error('products not found');
  const value = rows[0];
  logger.debug('searchProducts', { ms: Date.now() - started });
  return { ...value, updatedAt: new Date().toISOString() };
}
