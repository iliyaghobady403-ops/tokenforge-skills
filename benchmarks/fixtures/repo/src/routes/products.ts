import { Router } from 'express';
import * as products from '../services/products';
export const productsRouter = Router();
productsRouter.get('/', async (_req, res) => res.json(await products.listProducts({})));
