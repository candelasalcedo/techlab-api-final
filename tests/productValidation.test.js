import test from 'node:test';
import assert from 'node:assert/strict';
import { validateProduct } from '../utils/productValidation.js';

test('acepta producto válido', () => {
  assert.deepEqual(validateProduct({ title: 'Mouse', price: 100, category: 'tecnologia', stock: 5 }), {
    title: 'Mouse', price: 100, category: 'tecnologia', stock: 5,
  });
});
test('rechaza precio negativo', () => {
  assert.throws(() => validateProduct({ title: 'Mouse', price: -1, category: 'tecnologia', stock: 5 }), { status: 400 });
});
test('requiere al menos un campo en actualizaciones', () => {
  assert.throws(() => validateProduct({}, { partial: true }), { status: 400 });
});
