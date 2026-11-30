const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api'
).replace(/\/$/, '');

async function requestJson(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}/${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const isJson = (response.headers.get('content-type') || '').includes(
    'application/json'
  );
  const data = isJson ? await response.json() : null;

  if (!response.ok) {
    const detail =
      data?.detail ||
      data?.error ||
      (typeof data === 'object' && data !== null
        ? Object.values(data).flat().join(' ')
        : '') ||
      `El servidor respondió ${response.status}.`;
    throw new Error(detail);
  }
  return data;
}

export const getCategorias = () => requestJson('categorias/');

export const getProductos = (filtros = {}) => {
  const params = new URLSearchParams();

  if (filtros.search && filtros.search.trim()) {
    params.set('search', filtros.search.trim());
  }
  if (filtros.categoria && filtros.categoria !== 'Todas') {
    params.set('categoria', filtros.categoria);
  }
  if (filtros.soloOfertas) {
    params.set('solo_ofertas', 'true');
  }
  if (filtros.soloDisponibles) {
    params.set('solo_disponibles', 'true');
  }
  if (filtros.orden) {
    params.set('orden', filtros.orden);
  }

  const query = params.toString();
  return requestJson(query ? `productos/?${query}` : 'productos/');
};

export const getProductoDetalle = (id) => requestJson(`productos/${id}/`);

export const actualizarInventarioProducto = (id, payload) =>
  requestJson(`productos/${id}/inventario/`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });

export const getResumenInventario = () => requestJson('inventario/resumen/');

export const getRecomendacionesPortada = (limit = 4) =>
  requestJson(`recomendaciones/?limit=${limit}`);

export const getRecomendacionesProducto = (id, limit = 3) =>
  requestJson(`productos/${id}/recomendaciones/?limit=${limit}`);
