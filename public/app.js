'use strict';

// El token solo se mantiene en memoria: cerrar o recargar la página cierra la sesión.
let token = null;
let products = [];
let editingId = null;

const $ = (selector) => document.querySelector(selector);
const formatPrice = (price) => new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 2 }).format(price);

async function api(path, { method = 'GET', body, authenticated = false } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (authenticated && token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(path, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  let data = null;
  if (response.status !== 204) {
    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('application/json')) data = await response.json();
  }
  if (!response.ok) {
    const error = new Error(data?.error || `Error HTTP ${response.status}`);
    error.status = response.status;
    throw error;
  }
  return data;
}

function notice(message, error = false) {
  const element = $('#notice');
  element.textContent = message;
  element.classList.toggle('error', error);
  element.classList.remove('hidden');
}

function setLoggedIn(active, email = '') {
  $('#login-section').classList.toggle('hidden', active);
  $('#new-button').classList.toggle('hidden', !active);
  $('#logout-button').classList.toggle('hidden', !active);
  $('#session-label').textContent = active ? email : 'Modo consulta';
  renderProducts();
}

function renderProducts() {
  const root = $('#products-list');
  root.replaceChildren();
  const search = $('#search').value.trim().toLocaleLowerCase('es');
  const visible = products.filter((p) => `${p.title} ${p.category}`.toLocaleLowerCase('es').includes(search));
  $('#total-products').textContent = products.length;
  $('#total-categories').textContent = new Set(products.map((p) => p.category)).size;
  $('#total-stock').textContent = products.reduce((total, p) => total + (Number(p.stock) || 0), 0);
  $('#product-count').textContent = `${visible.length} producto${visible.length === 1 ? '' : 's'} en pantalla`;
  if (!visible.length) {
    const empty = document.createElement('p');
    empty.className = 'empty-state';
    empty.textContent = search ? 'No encontramos productos con esa búsqueda.' : 'Todavía no hay productos. Iniciá sesión para agregar uno.';
    root.append(empty);
    return;
  }
  for (const product of visible) {
    const row = document.createElement('article');
    row.className = 'product-item';
    const info = document.createElement('div');
    info.className = 'product-info';
    const icon = document.createElement('span');
    icon.className = 'product-icon';
    icon.textContent = '📦';
    icon.setAttribute('aria-hidden', 'true');
    const details = document.createElement('div');
    const name = document.createElement('div');
    name.className = 'product-name';
    name.textContent = product.title;
    const category = document.createElement('div');
    category.className = 'product-meta';
    category.textContent = product.category;
    details.append(name, category);
    info.append(icon, details);
    const right = document.createElement('div');
    right.className = 'product-right';
    const price = document.createElement('div');
    price.className = 'product-price';
    price.textContent = formatPrice(product.price);
    const stock = document.createElement('span');
    stock.className = `stock${product.stock <= 5 ? ' low' : ''}`;
    stock.textContent = `Stock: ${product.stock}`;
    price.append(stock);
    right.append(price);
    if (token) {
      const actions = document.createElement('div');
      actions.className = 'row-actions';
      const edit = document.createElement('button');
      edit.type = 'button';
      edit.className = 'button button-outline';
      edit.textContent = 'Editar';
      edit.addEventListener('click', () => openForm(product));
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'button button-danger';
      remove.textContent = 'Eliminar';
      remove.addEventListener('click', () => deleteProduct(product));
      actions.append(edit, remove);
      right.append(actions);
    }
    row.append(info, right);
    root.append(row);
  }
}

async function loadProducts() {
  $('#refresh-button').disabled = true;
  try {
    products = await api('/api/products');
    if (!Array.isArray(products)) throw new Error('La API devolvió un formato inesperado.');
    renderProducts();
  } catch (error) {
    notice(`No se pudo cargar el catálogo: ${error.message}`, true);
    $('#product-count').textContent = 'Error de conexión';
    $('#products-list').replaceChildren();
  } finally {
    $('#refresh-button').disabled = false;
  }
}

$('#login-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  $('#login-error').textContent = '';
  const submit = $('#login-form button[type="submit"]');
  submit.disabled = true;
  try {
    const result = await api('/auth/login', {
      method: 'POST',
      body: { email: $('#login-email').value.trim(), password: $('#login-password').value }
    });
    if (!result?.token) throw new Error('La API no devolvió un token.');
    token = result.token;
    $('#login-password').value = '';
    setLoggedIn(true, $('#login-email').value.trim());
    notice('Ingresaste correctamente. Ya podés administrar los productos.');
  } catch (error) {
    $('#login-error').textContent = error.message;
  } finally {
    submit.disabled = false;
  }
});

$('#logout-button').addEventListener('click', () => {
  token = null;
  $('#login-form').reset();
  setLoggedIn(false);
  notice('Sesión cerrada. Podés seguir consultando el catálogo.');
});

function openForm(product = null) {
  editingId = product?.id ?? null;
  $('#form-title').textContent = product ? 'Editar producto' : 'Nuevo producto';
  $('#save-button').textContent = product ? 'Guardar cambios' : 'Crear producto';
  $('#product-title').value = product?.title ?? '';
  $('#product-price').value = product?.price ?? '';
  $('#product-category').value = product?.category ?? '';
  $('#product-stock').value = product?.stock ?? '';
  $('#form-error').textContent = '';
  $('#product-dialog').showModal();
  $('#product-title').focus();
}

$('#new-button').addEventListener('click', () => openForm());
$('#close-dialog').addEventListener('click', () => $('#product-dialog').close());
$('#cancel-dialog').addEventListener('click', () => $('#product-dialog').close());

$('#product-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  $('#form-error').textContent = '';
  const button = $('#save-button');
  const body = {
    title: $('#product-title').value.trim(),
    price: Number($('#product-price').value),
    category: $('#product-category').value.trim(),
    stock: Number($('#product-stock').value)
  };
  if (!body.title || !body.category || $('#product-price').value === '' || $('#product-stock').value === '' || body.price < 0 || !Number.isFinite(body.price) || !Number.isInteger(body.stock) || body.stock < 0) {
    $('#form-error').textContent = 'Completá los campos. Precio y stock deben ser valores válidos no negativos.';
    return;
  }
  button.disabled = true;
  try {
    await api(editingId ? `/api/products/${encodeURIComponent(editingId)}` : '/api/products/create', {
      method: editingId ? 'PUT' : 'POST',
      body,
      authenticated: true
    });
    $('#product-dialog').close();
    notice(editingId ? 'Producto actualizado correctamente.' : 'Producto creado correctamente.');
    await loadProducts();
  } catch (error) {
    $('#form-error').textContent = error.status === 401 ? 'La sesión venció. Cerrá sesión e ingresá nuevamente.' : error.message;
  } finally {
    button.disabled = false;
  }
});

async function deleteProduct(product) {
  if (!window.confirm(`¿Seguro que querés eliminar "${product.title}"? Esta acción no se puede deshacer.`)) return;
  try {
    await api(`/api/products/${encodeURIComponent(product.id)}`, { method: 'DELETE', authenticated: true });
    notice(`Se eliminó "${product.title}".`);
    await loadProducts();
  } catch (error) {
    notice(error.status === 401 ? 'La sesión venció. Cerrá sesión e ingresá nuevamente.' : `No se pudo eliminar: ${error.message}`, true);
  }
}

$('#refresh-button').addEventListener('click', loadProducts);
$('#search').addEventListener('input', renderProducts);
loadProducts();
