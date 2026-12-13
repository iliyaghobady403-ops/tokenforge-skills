import express from 'express';
import { cartRouter } from './routes/cart';
import { ordersRouter } from './routes/orders';
import { productsRouter } from './routes/products';
import { auth } from './middleware/auth';

const app = express();
app.use(express.json());
app.use(auth);
app.use('/cart', cartRouter);
app.use('/orders', ordersRouter);
app.use('/products', productsRouter);
app.listen(process.env.PORT ?? 3000);
