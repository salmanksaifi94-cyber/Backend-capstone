import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { asyncHandler } from './errorMiddleware.js';

export const protect = asyncHandler(async (req, res, next) => {
  const token = req.headers.authorization?.startsWith('Bearer ')
    ? req.headers.authorization.slice(7) : null;
  if (!token) return res.status(401).json({ message: 'Sign in to continue' });
  let claims;
  try {
    claims = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
  } catch {
    return res.status(401).json({ message: 'Your session has expired' });
  }
  const user = await User.findById(claims.sub).select('-password -refreshTokenHash');
  if (!user || !user.active) return res.status(401).json({ message: 'Account unavailable' });
  req.user = user;
  next();
});
