import type { Coupon } from '../types';
const COUPONS: Coupon[] = [
  { code: 'XMAS10', percent: 10, expiresAt: Date.parse('2025-12-31') },
  { code: 'WELCOME5', percent: 5, expiresAt: Date.parse('2030-01-01') },
];
export const findCoupon = (code: string) => COUPONS.find((c) => c.code === code);
