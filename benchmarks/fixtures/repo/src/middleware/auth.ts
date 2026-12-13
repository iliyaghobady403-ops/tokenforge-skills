import type { Request, Response, NextFunction } from 'express';
import { verify } from 'jsonwebtoken';
export function auth(req: Request, res: Response, next: NextFunction) {
  const h = req.headers.authorization ?? '';
  try { (req as any).user = verify(h.replace('Bearer ', ''), process.env.JWT_SECRET!); next(); }
  catch { res.status(401).json({ error: 'unauthorized' }); }
}
