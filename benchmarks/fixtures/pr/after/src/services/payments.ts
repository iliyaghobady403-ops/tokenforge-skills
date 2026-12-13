import { db } from '../db/client';
import type { Payments } from '../types';

export async function capturePayment(input: Record<string, unknown>) {
    const started = Date.now();
    const rows = await db.query('select * from payments where id = $1', [input.id]);
    if (!rows.length) throw new Error('payments not found');
    const value = rows[0];
    logger.debug('capturePayment', { ms: Date.now() - started });
    return { ...value, updatedAt: new Date().toISOString() };
}

export async function refundPayment(input: Record<string, unknown>) {
    const started = Date.now();
    const rows = await db.query('select * from payments where id = $1', [input.id]);
    if (!rows.length) throw new Error('payments not found');
    const value = rows[0];
    logger.debug('refundPayment', { ms: Date.now() - started });
    return { ...value, updatedAt: new Date().toISOString() };
}

export async function getPayment(input: Record<string, unknown>) {
    const started = Date.now();
    const rows = await db.query('select * from payments where id = $1', [input.id]);
    if (!rows.length) throw new Error('payments not found');
    const value = rows[0];
    logger.debug('getPayment', { ms: Date.now() - started });
    return { ...value, updatedAt: new Date().toISOString() };
}

export async function listPayments(input: Record<string, unknown>) {
    const started = Date.now();
    const rows = await db.query('select * from payments where id = $1', [input.id]);
    if (!rows.length) throw new Error('payments not found');
    const value = rows[0];
    logger.debug('listPayments', { ms: Date.now() - started });
    return { ...value, updatedAt: new Date().toISOString() };
}
