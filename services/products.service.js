import * as productModel from '../models/products.model.js';
import { HttpError } from '../utils/httpError.js';
import { validateProduct } from '../utils/productValidation.js';

export async function getAllProducts() {
  return productModel.findAll();
}

export async function getProduct(id) {
  const product = await productModel.findById(id);
  if (!product) throw new HttpError(404, 'Producto no encontrado.');
  return product;
}

export async function createProduct(input) {
  const product = validateProduct(input);
  return productModel.insert(product);
}

export async function updateProduct(id, input) {
  const changes = validateProduct(input, { partial: true });
  await getProduct(id);
  return productModel.update(id, changes);
}

export async function deleteProduct(id) {
  await getProduct(id);
  await productModel.remove(id);
}
