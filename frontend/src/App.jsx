import { useCallback, useEffect, useState } from 'react';
import {
  actualizarInventarioProducto,
  getCategorias,
  getProductoDetalle,
  getProductos,
  getRecomendacionesPortada,
  getRecomendacionesProducto,
  getResumenInventario,
} from './services/catalogo';
import Header from './components/Header';
import PromoBanner from './components/PromoBanner';
import RecommendationsSection from './components/RecommendationsSection';
import SearchFilterBar from './components/SearchFilterBar';
import ProductCard from './components/ProductCard';
import ProductDetailModal from './components/ProductDetailModal';
import InventoryPanel from './components/InventoryPanel';

export default function App() {
  const [categorias, setCategorias] = useState([]);
  const [productos, setProductos] = useState([]);
  const [todosProductos, setTodosProductos] = useState([]);
  const [recomendadosPortada, setRecomendadosPortada] = useState([]);
  const [resumenInventario, setResumenInventario] = useState(null);

  // Filtros y búsqueda con debounce (~220ms)
  const [busqueda, setBusqueda] = useState('');
  const [busquedaDebounced, setBusquedaDebounced] = useState('');
  const [categoriaActual, setCategoriaActual] = useState('Todas');
  const [soloOfertas, setSoloOfertas] = useState(false);
  const [soloDisponibles, setSoloDisponibles] = useState(false);
  const [orden, setOrden] = useState('nombre');

  // Estados de carga y modal de detalle
  const [estado, setEstado] = useState('cargando');
  const [cargandoCatalogo, setCargandoCatalogo] = useState(false);
  const [error, setError] = useState('');
  const [procesandoId, setProcesandoId] = useState(null);

  const [productoDetalle, setProductoDetalle] = useState(null);
  const [recomendacionesModal, setRecomendacionesModal] = useState([]);
  const [cargandoDetalle, setCargandoDetalle] = useState(false);

  // Debounce de ~220ms para la barra de búsqueda
  useEffect(() => {
    const timer = setTimeout(() => {
      setBusquedaDebounced(busqueda);
    }, 220);
    return () => clearTimeout(timer);
  }, [busqueda]);

  // Carga inicial de categorías, inventario y recomendaciones
  const cargarDatosGlobales = useCallback(async () => {
    try {
      const [cats, todos, resumen, recPortada] = await Promise.all([
        getCategorias(),
        getProductos(),
        getResumenInventario(),
        getRecomendacionesPortada(4),
      ]);
      setCategorias(cats);
      setTodosProductos(todos);
      setResumenInventario(resumen);
      setRecomendadosPortada(recPortada);
    } catch (err) {
      setError(`${err.message} Comprueba que el servidor Django esté activo.`);
      setEstado('error');
    }
  }, []);

  useEffect(() => {
    cargarDatosGlobales();
  }, [cargarDatosGlobales]);

  // Carga reactiva de productos filtrados desde el backend DRF
  const cargarProductosFiltrados = useCallback(async () => {
    setCargandoCatalogo(true);
    try {
      const lista = await getProductos({
        search: busquedaDebounced,
        categoria: categoriaActual,
        soloOfertas,
        soloDisponibles,
        orden,
      });
      setProductos(lista);
      setEstado('listo');
      setError('');
    } catch (err) {
      setError(`${err.message} Comprueba que Django esté activo en el puerto 8000.`);
      setEstado('error');
    } finally {
      setCargandoCatalogo(false);
    }
  }, [busquedaDebounced, categoriaActual, soloOfertas, soloDisponibles, orden]);

  useEffect(() => {
    cargarProductosFiltrados();
  }, [cargarProductosFiltrados]);

  // Abrir modal de detalle e incrementar vistas (GET /api/productos/<id>/)
  const handleVerDetalle = async (producto) => {
    setProductoDetalle(producto);
    setRecomendacionesModal([]);
    setCargandoDetalle(true);

    try {
      const [detalleActualizado, recs] = await Promise.all([
        getProductoDetalle(producto.id),
        getRecomendacionesProducto(producto.id, 3),
      ]);
      setProductoDetalle(detalleActualizado);
      setRecomendacionesModal(recs);

      // Refrescar contador de vistas en las listas locales
      setProductos((prev) =>
        prev.map((item) =>
          item.id === detalleActualizado.id ? detalleActualizado : item
        )
      );
      setTodosProductos((prev) =>
        prev.map((item) =>
          item.id === detalleActualizado.id ? detalleActualizado : item
        )
      );
    } catch {
      // Mantiene el producto base si falla la red
    } finally {
      setCargandoDetalle(false);
    }
  };

  // Operación de inventario (entrada, salida, ajuste o compra rápida -1)
  const handleOperacionInventario = async (productoId, payload) => {
    setProcesandoId(productoId);
    try {
      const respuesta = await actualizarInventarioProducto(productoId, payload);
      const actualizado = respuesta.producto || respuesta;

      await Promise.all([
        cargarProductosFiltrados(),
        cargarDatosGlobales(),
      ]);

      if (productoDetalle && productoDetalle.id === productoId) {
        setProductoDetalle(actualizado);
        const recs = await getRecomendacionesProducto(productoId, 3);
        setRecomendacionesModal(recs);
      }
      return respuesta;
    } finally {
      setProcesandoId(null);
    }
  };

  const handleCompraRapida = async (producto) => {
    try {
      await handleOperacionInventario(producto.id, {
        tipo: 'salida',
        cantidad: 1,
        motivo: 'Compra rápida (-1) desde tienda SHOPY-DG',
      });
    } catch (err) {
      alert(err.message || 'No se pudo procesar la compra rápida.');
    }
  };

  const limpiarFiltros = () => {
    setBusqueda('');
    setBusquedaDebounced('');
    setCategoriaActual('Todas');
    setSoloOfertas(false);
    setSoloDisponibles(false);
    setOrden('nombre');
  };

  const alertasStock =
    resumenInventario?.alertas_totales ??
    (resumenInventario
      ? Number(resumenInventario.stock_bajo || 0) +
        Number(resumenInventario.agotados || 0)
      : 0);

  const totalOfertasActivas = todosProductos.filter(
    (p) => p.en_promocion && Number(p.descuento_porcentaje) > 0
  ).length;

  return (
    <div className="app-shell">
      <Header
        alertasStock={alertasStock}
        soloOfertas={soloOfertas}
        onIrOfertas={() => setSoloOfertas(true)}
      />

      <main className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-20 flex-1">
        {/* Hero / Intro */}
        <section className="text-center max-w-3xl mx-auto pt-2 pb-8">
          <span className="eyebrow">TECNOLOGÍA SELECCIONADA · LAB 14</span>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-slate-900 mt-3 mb-3 leading-tight">
            Encuentra tu próximo{' '}
            <span className="text-indigo-600">favorito tecnológico.</span>
          </h1>
          <p className="text-sm sm:text-base text-slate-600">
            Equipos, monitores y periféricos con descuentos en vivo, recomendaciones inteligentes y control de stock en tiempo real.
          </p>
        </section>

        {/* Banner Promocional (Marketing) */}
        <PromoBanner
          soloOfertas={soloOfertas}
          onToggleSoloOfertas={() => setSoloOfertas((prev) => !prev)}
          totalOfertas={totalOfertasActivas}
        />

        {/* Sección Recomendados en Portada */}
        <RecommendationsSection
          recomendados={recomendadosPortada}
          onVerDetalle={handleVerDetalle}
          onCompraRapida={handleCompraRapida}
          procesandoId={procesandoId}
        />

        {/* Catálogo Principal */}
        <section id="catalogo" aria-label="Catálogo de productos">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                Catálogo SHOPY-DG
              </h2>
              <p className="text-xs sm:text-sm text-slate-500">
                Filtra por categoría, promociones activas, disponibilidad o popularidad.
              </p>
            </div>
          </div>

          <SearchFilterBar
            categorias={categorias}
            busqueda={busqueda}
            onChangeBusqueda={setBusqueda}
            categoriaActual={categoriaActual}
            onChangeCategoria={setCategoriaActual}
            soloOfertas={soloOfertas}
            onToggleSoloOfertas={() => setSoloOfertas((prev) => !prev)}
            soloDisponibles={soloDisponibles}
            onToggleSoloDisponibles={() => setSoloDisponibles((prev) => !prev)}
            orden={orden}
            onChangeOrden={setOrden}
            onLimpiarFiltros={limpiarFiltros}
            totalResultados={productos.length}
            cargando={cargandoCatalogo}
          />

          {estado === 'cargando' && (
            <div className="notice" role="status">
              Cargando productos desde Django REST Framework…
            </div>
          )}

          {estado === 'error' && (
            <div className="notice notice-error" role="alert">
              {error}
            </div>
          )}

          {estado === 'listo' && productos.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {productos.map((producto) => (
                <ProductCard
                  key={producto.id}
                  producto={producto}
                  onVerDetalle={handleVerDetalle}
                  onCompraRapida={handleCompraRapida}
                  procesandoId={procesandoId}
                />
              ))}
            </div>
          )}

          {estado === 'listo' && productos.length === 0 && (
            <div className="notice space-y-3">
              <p className="font-semibold text-slate-700">
                No se encontraron productos con los filtros seleccionados.
              </p>
              <button
                type="button"
                onClick={limpiarFiltros}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 cursor-pointer"
              >
                Restablecer todos los filtros
              </button>
            </div>
          )}
        </section>

        {/* Panel de Gestión de Inventario */}
        <InventoryPanel
          productos={todosProductos.length > 0 ? todosProductos : productos}
          resumen={resumenInventario}
          onOperacionInventario={handleOperacionInventario}
          procesandoId={procesandoId}
        />
      </main>

      {/* Modal de Detalle y Recomendaciones por Contenido */}
      <ProductDetailModal
        producto={productoDetalle}
        recomendaciones={recomendacionesModal}
        cargandoDetalle={cargandoDetalle}
        onCerrar={() => setProductoDetalle(null)}
        onSeleccionarRecomendado={handleVerDetalle}
        onOperacionInventario={handleOperacionInventario}
        procesandoId={procesandoId}
      />

      <footer id="contacto" className="site-footer">
        <span className="footer-brand">SHOPY-DG</span>
        <span>
          Catálogo tecnológico, marketing e inventario · Desarrollado por Dante Gonzales
        </span>
        <a href="mailto:contacto@shopy-dg.example">Contacto</a>
      </footer>
    </div>
  );
}
