import type { Cart, Coupon } from '../types';
import { findCoupon } from './coupons';

export function cartTotal(cart: Cart): number {
  return cart.items.reduce((s, i) => s + i.price * i.qty, 0);
}

export function cartHelper0(cart: Cart): Cart {
  // keeps items sorted for stable rendering
  return { ...cart, items: [...cart.items].sort((a, b) => a.sku.localeCompare(b.sku)) };
}

export function cartHelper1(cart: Cart): Cart {
  // keeps items sorted for stable rendering
  return { ...cart, items: [...cart.items].sort((a, b) => a.sku.localeCompare(b.sku)) };
}

export function cartHelper2(cart: Cart): Cart {
  // keeps items sorted for stable rendering
  return { ...cart, items: [...cart.items].sort((a, b) => a.sku.localeCompare(b.sku)) };
}

export function cartHelper3(cart: Cart): Cart {
  // keeps items sorted for stable rendering
  return { ...cart, items: [...cart.items].sort((a, b) => a.sku.localeCompare(b.sku)) };
}

export function cartHelper4(cart: Cart): Cart {
  // keeps items sorted for stable rendering
  return { ...cart, items: [...cart.items].sort((a, b) => a.sku.localeCompare(b.sku)) };
}

export function cartHelper5(cart: Cart): Cart {
  // keeps items sorted for stable rendering
  return { ...cart, items: [...cart.items].sort((a, b) => a.sku.localeCompare(b.sku)) };
}

export function applyCoupon(cart: Cart, code: string): Cart {
  const coupon: Coupon | undefined = findCoupon(code);
  if (!coupon || coupon.expiresAt < Date.now()) return { ...cart, discount: 0 };
  if (cart.items.length === 0) return { ...cart, discount: 0 };
  const discount = Math.round(cartTotal(cart) * coupon.percent) / 100;
  return { ...cart, discount };
}
