import { Router } from 'express';
import { applyCoupon } from '../services/cart';
export const cartRouter = Router();
cartRouter.post('/:id/coupon', async (req, res) => {
  const cart = await loadCart(req.params.id);
  res.json(applyCoupon(cart, String(req.body.code ?? '')));
});
