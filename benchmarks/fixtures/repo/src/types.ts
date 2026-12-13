export interface Cart { id: string; items: { sku: string; price: number; qty: number }[]; discount: number }
export interface Coupon { code: string; percent: number; expiresAt: number }
export interface Order { id: string; total: number }
export interface Product { sku: string; price: number }
export interface User { id: string; email: string }
