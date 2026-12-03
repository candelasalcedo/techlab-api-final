import { db } from '../config/firebase.js';

const products = db.collection('products');

export async function findAll() {
  const snapshot = await products.get();
  return snapshot.docs.map((document) => ({ id: document.id, ...document.data() }));
}

export async function findById(id) {
  const snapshot = await products.doc(id).get();
  return snapshot.exists ? { id: snapshot.id, ...snapshot.data() } : null;
}

export async function insert(product) {
  const reference = await products.add(product);
  return { id: reference.id, ...product };
}

export async function update(id, changes) {
  const reference = products.doc(id);
  // Firestore Admin update() falla si el documento no existe.
  await reference.update(changes);
  return findById(id);
}

export async function remove(id) {
  await products.doc(id).delete();
}
