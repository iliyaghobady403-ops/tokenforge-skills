import { describe, it, expect } from 'vitest';
import { applyCoupon } from '../src/services/cart';
const makeCart = (items: any[]) => ({ id: 'c1', items: items.map((i) => ({ qty: 1, ...i })), discount: 0 });
describe('applyCoupon', () => {
  it('applies a valid coupon', () => { expect(applyCoupon(makeCart([{ sku: 'A1', price: 100 }]), 'WELCOME5').discount).toBe(5); });
  it('rejects expired coupons', () => {
    const cart = makeCart([{ sku: 'A1', price: 100 }]);
    const res = applyCoupon(cart, 'XMAS10');
    expect(res.discount).toBe(0);
  });
});
