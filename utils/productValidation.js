import { HttpError } from './httpError.js';

const fields = ['title', 'price', 'category', 'stock'];

export function validateProduct(input, { partial = false } = {}) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new HttpError(400, 'El cuerpo debe ser un objeto JSON.');
  }
  const keys = Object.keys(input);
  if (!partial && fields.some((key) => !Object.hasOwn(input, key))) {
    throw new HttpError(400, 'Faltan campos: title, price, category y stock.');
  }
  if (partial && !keys.length) {
    throw new HttpError(400, 'Debés enviar al menos un campo para actualizar.');
  }
  if (keys.some((key) => !fields.includes(key))) {
    throw new HttpError(400, 'El producto contiene campos no permitidos.');
  }
  if (Object.hasOwn(input, 'title') && (typeof input.title !== 'string' || !input.title.trim())) {
    throw new HttpError(400, 'title debe ser un texto no vacío.');
  }
  if (Object.hasOwn(input, 'category') && (typeof input.category !== 'string' || !input.category.trim())) {
    throw new HttpError(400, 'category debe ser un texto no vacío.');
  }
  if (Object.hasOwn(input, 'price') && (typeof input.price !== 'number' || !Number.isFinite(input.price) || input.price < 0)) {
    throw new HttpError(400, 'price debe ser un número mayor o igual a 0.');
  }
  if (Object.hasOwn(input, 'stock') && (!Number.isInteger(input.stock) || input.stock < 0)) {
    throw new HttpError(400, 'stock debe ser un entero mayor o igual a 0.');
  }
  return Object.fromEntries(keys.map((key) => [key, typeof input[key] === 'string' ? input[key].trim() : input[key]]));
}
