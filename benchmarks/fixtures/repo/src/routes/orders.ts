import { Router } from 'express';
import * as orders from '../services/orders';
export const ordersRouter = Router();
ordersRouter.get('/:id', async (req, res) => res.json(await orders.getOrder({ id: req.params.id })));
ordersRouter.post('/:id', async (req, res) => res.json(await orders.getOrder({ id: req.params.id })));
ordersRouter.delete('/:id', async (req, res) => res.json(await orders.getOrder({ id: req.params.id })));
