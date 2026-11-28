import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import nodemailer from 'nodemailer';
import User from '../models/User.js';
import Provider from '../models/Provider.js';
import { asyncHandler } from '../middleware/errorMiddleware.js';

const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
  path: '/api/auth'
});
const digest = (token) => crypto.createHash('sha256').update(token).digest('hex');
function createTokens(user) {
  const accessToken = jwt.sign({ sub: user.id, role: user.role }, process.env.JWT_ACCESS_SECRET, { expiresIn: '15m' });
  const refreshToken = jwt.sign({ sub: user.id, type: 'refresh', jti: crypto.randomUUID() }, process.env.JWT_REFRESH_SECRET, { expiresIn: '7d' });
  return { accessToken, refreshToken };
}
async function sendSession(user, res, status = 200) {
  const tokens = createTokens(user);
  user.refreshTokenHash = digest(tokens.refreshToken);
  await user.save();
  res.cookie('fixnear_refresh', tokens.refreshToken, { ...cookieOptions(), maxAge: 7 * 24 * 60 * 60 * 1000 });
  res.status(status).json({
    accessToken: tokens.accessToken,
    user: { id: user.id, name: user.name, email: user.email, phone: user.phone, role: user.role }
  });
}

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, phone, role } = req.body || {};
  if ([name, email, password, phone].some((value) => typeof value !== 'string' || !value.trim()) || !['customer', 'provider'].includes(role)) {
    return res.status(400).json({ message: 'Name, email, phone, password, and a valid role are required' });
  }
  const normalizedEmail = email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) return res.status(400).json({ message: 'Enter a valid email address' });
  if (password.length < 8) return res.status(400).json({ message: 'Password must be at least 8 characters' });
  if (await User.findOne({ email: normalizedEmail })) {
    return res.status(409).json({ message: 'An account with this email already exists. Please sign in instead.' });
  }
  const user = await User.create({ name: name.trim(), email: normalizedEmail, phone: phone.trim(), password: await bcrypt.hash(password, 12), role });
  try {
    if (role === 'provider') await Provider.create({ user: user._id });
  } catch (error) {
    await User.findByIdAndDelete(user._id);
    throw error;
  }
  await sendSession(user, res, 201);
});

export const login = asyncHandler(async (req, res) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  const user = await User.findOne({ email }).select('+password');
  if (!user || !user.active || !await bcrypt.compare(password, user.password)) {
    return res.status(401).json({ message: 'Email or password is incorrect' });
  }
  await sendSession(user, res);
});

export const refresh = asyncHandler(async (req, res) => {
  const token = req.cookies.fixnear_refresh;
  if (!token) return res.status(401).json({ message: 'Session expired. Please sign in again.' });
  let claims;
  try { claims = jwt.verify(token, process.env.JWT_REFRESH_SECRET); } catch {
    res.clearCookie('fixnear_refresh', cookieOptions());
    return res.status(401).json({ message: 'Session expired. Please sign in again.' });
  }
  const user = await User.findById(claims.sub).select('+refreshTokenHash');
  if (!user || !user.active || !user.refreshTokenHash || user.refreshTokenHash !== digest(token)) {
    if (user) { user.refreshTokenHash = undefined; await user.save(); }
    res.clearCookie('fixnear_refresh', cookieOptions());
    return res.status(401).json({ message: 'Session expired. Please sign in again.' });
  }
  await sendSession(user, res);
});

export const logout = asyncHandler(async (req, res) => {
  const token = req.cookies.fixnear_refresh;
  let userId;
  if (token) {
    try { userId = jwt.verify(token, process.env.JWT_REFRESH_SECRET).sub; } catch (error) {
      if (!['JsonWebTokenError', 'TokenExpiredError', 'NotBeforeError'].includes(error.name)) throw error;
    }
  }
  if (userId) await User.findByIdAndUpdate(userId, { $unset: { refreshTokenHash: 1 } });
  res.clearCookie('fixnear_refresh', cookieOptions()).json({ message: 'Signed out' });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD, MAIL_FROM, CLIENT_ORIGIN } = process.env;
  if (!SMTP_HOST || !SMTP_PORT || !SMTP_USER || !SMTP_PASSWORD || !MAIL_FROM) {
    return res.status(503).json({ message: 'Password recovery is not configured. Please contact FixNear support.' });
  }
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  if (!email) return res.status(400).json({ message: 'Email address is required' });
  const user = await User.findOne({ email });
  if (user && user.active) {
    const token = crypto.randomBytes(32).toString('hex');
    user.passwordResetTokenHash = digest(token);
    user.passwordResetExpires = new Date(Date.now() + 60 * 60 * 1000);
    await user.save();
    const transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port: Number(SMTP_PORT),
      secure: Number(SMTP_PORT) === 465,
      auth: { user: SMTP_USER, pass: SMTP_PASSWORD }
    });
    const resetUrl = `${CLIENT_ORIGIN || 'http://localhost:5173'}/reset-password/${token}`;
    await transporter.sendMail({
      from: MAIL_FROM,
      to: user.email,
      subject: 'Reset your FixNear password',
      text: `Use this link within one hour to reset your FixNear password: ${resetUrl}`,
      html: `<p>Use this link within one hour to reset your FixNear password:</p><p><a href="${resetUrl}">Reset password</a></p>`
    });
  }
  res.json({ message: 'If an account exists for that email, password reset instructions will be sent.' });
});

export const resetPassword = asyncHandler(async (req, res) => {
  const { token, password } = req.body;
  if (typeof token !== 'string' || typeof password !== 'string' || password.length < 8) {
    return res.status(400).json({ message: 'A valid reset link and a password of at least 8 characters are required' });
  }
  const user = await User.findOne({
    passwordResetTokenHash: digest(token),
    passwordResetExpires: { $gt: new Date() }
  }).select('+passwordResetTokenHash +passwordResetExpires');
  if (!user || !user.active) return res.status(400).json({ message: 'This reset link is invalid or has expired' });
  user.password = await bcrypt.hash(password, 12);
  user.passwordResetTokenHash = undefined;
  user.passwordResetExpires = undefined;
  user.refreshTokenHash = undefined;
  await user.save();
  res.json({ message: 'Password updated. Please sign in with your new password.' });
});
