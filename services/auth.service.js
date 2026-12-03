import jwt from 'jsonwebtoken';
import { timingSafeEqual } from 'node:crypto';
import { HttpError } from '../utils/httpError.js';

function equalConstantTime(a, b) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

export function login({ email, password } = {}) {
  if (typeof email !== 'string' || typeof password !== 'string' || !email || !password) {
    throw new HttpError(400, 'Debés enviar email y password.');
  }
  const expectedEmail = process.env.ADMIN_EMAIL;
  const expectedPassword = process.env.ADMIN_PASSWORD;
  if (!expectedEmail || !expectedPassword || !equalConstantTime(email, expectedEmail) || !equalConstantTime(password, expectedPassword)) {
    throw new HttpError(401, 'Credenciales incorrectas.');
  }
  return {
    token: jwt.sign({ sub: email, role: 'admin' }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || '1h',
      algorithm: 'HS256',
    }),
    tokenType: 'Bearer',
  };
}
