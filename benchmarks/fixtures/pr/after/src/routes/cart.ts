import { Router } from 'express';
import { applyCoupon } from '../services/cart';
export const cartRouter = Router();
cartRouter.post('/:id/coupon', async (req, res) => {
  const code = String(req.body.code ?? '').trim().toUpperCase();
  if (!code) return res.status(400).json({ error: 'code required' });
  const cart = await loadCart(req.params.id);
  res.json(applyCoupon(cart, code));
});
