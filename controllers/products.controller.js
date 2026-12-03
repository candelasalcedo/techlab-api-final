import * as service from '../services/products.service.js';

export async function list(req, res) {
  res.json(await service.getAllProducts());
}
export async function detail(req, res) {
  res.json(await service.getProduct(req.params.id));
}
export async function create(req, res) {
  const product = await service.createProduct(req.body);
  res.status(201).json(product);
}
export async function update(req, res) {
  res.json(await service.updateProduct(req.params.id, req.body));
}
export async function remove(req, res) {
  await service.deleteProduct(req.params.id);
  res.status(204).send();
}
