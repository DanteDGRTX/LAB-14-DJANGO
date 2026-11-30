import { useEffect } from 'react';
import {
  X,
  Tag,
  Eye,
  Sparkles,
  ShoppingBag,
  PlusCircle,
  Layers,
  ArrowRight,
} from 'lucide-react';
import { Button } from './ui/button';
import { getBadgeInventario } from './ProductCard';

const FALLBACK_IMG =
  'https://placehold.co/800x560/e2e8f0/475569?text=SHOPY-DG';

export default function ProductDetailModal({
  producto,
  recomendaciones = [],
  cargandoDetalle = false,
  onCerrar,
  onSeleccionarRecomendado,
  onOperacionInventario,
  procesandoId,
}) {
  useEffect(() => {
    if (!producto) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onCerrar();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [producto, onCerrar]);

  if (!producto) return null;

  const tienePromo =
    Boolean(producto.en_promocion) && Number(producto.descuento_porcentaje) > 0;
  const precioOriginal = Number(producto.precio || 0);
  const precioFinal = Number(
    producto.precio_final !== undefined ? producto.precio_final : producto.precio
  );
  const ahorro = Math.max(0, precioOriginal - precioFinal);
  const disponible = Number(producto.stock) > 0;
  const badgeStock = getBadgeInventario(producto);
  const IconoStock = badgeStock.Icono;
  const estaProcesando = procesandoId === producto.id;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/60 backdrop-blur-xs overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-producto-titulo"
      onClick={onCerrar}
    >
      <div
        className="relative w-full max-w-3xl rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Barra superior del modal */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 border-b border-slate-200 bg-slate-50/80">
          <div className="flex items-center gap-2 text-xs font-bold text-indigo-700">
            <Layers className="w-4 h-4" />
            <span>{producto.categoria_nombre || 'Catálogo SHOPY-DG'}</span>
            <span className="text-slate-300">•</span>
            <span className="inline-flex items-center gap-1 text-slate-600">
              <Eye className="w-3.5 h-3.5 text-indigo-500" />
              {producto.vistas ?? 0} visualizaciones
            </span>
          </div>
          <button
            type="button"
            onClick={onCerrar}
            aria-label="Cerrar detalle del producto"
            className="p-1.5 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-200/70 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Cuerpo scrollable */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            {/* Imagen */}
            <div className="relative rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 aspect-4/3">
              <img
                src={producto.imagen}
                alt={producto.nombre}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_IMG;
                }}
              />
              {tienePromo && (
                <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                  <span className="inline-flex items-center gap-1 rounded-full bg-rose-600 text-white px-3 py-1 text-xs font-extrabold shadow">
                    <Tag className="w-3.5 h-3.5" />-{producto.descuento_porcentaje}% OFF
                  </span>
                  {producto.etiqueta_promo && (
                    <span className="rounded-full bg-amber-400 text-slate-950 px-3 py-1 text-xs font-extrabold uppercase">
                      {producto.etiqueta_promo}
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Datos principales */}
            <div className="space-y-4">
              <div>
                <h2
                  id="modal-producto-titulo"
                  className="text-xl sm:text-2xl font-black text-slate-900 leading-tight"
                >
                  {producto.nombre}
                </h2>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  {producto.descripcion}
                </p>
              </div>

              {/* Bloque de precio */}
              <div className="rounded-2xl bg-slate-50 border border-slate-200/90 p-4 space-y-1.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  {tienePromo ? 'Precio final con descuento' : 'Precio unitario'}
                </span>
                <div className="flex items-baseline gap-3 flex-wrap">
                  <strong className="text-2xl sm:text-3xl font-black text-[#273c9b]">
                    S/ {precioFinal.toFixed(2)}
                  </strong>
                  {tienePromo && (
                    <span className="text-sm font-semibold text-slate-400 line-through">
                      S/ {precioOriginal.toFixed(2)}
                    </span>
                  )}
                </div>
                {tienePromo && ahorro > 0 && (
                  <p className="text-xs font-bold text-rose-600">
                    Ahorro directo de S/ {ahorro.toFixed(2)} ({producto.descuento_porcentaje}% OFF)
                  </p>
                )}
              </div>

              {/* Estado de inventario */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs">
                <div>
                  <span className="text-slate-500 font-semibold">Stock actual: </span>
                  <strong className="text-slate-900 font-extrabold">
                    {producto.stock} unidades
                  </strong>
                  <span className="text-slate-400 ml-1.5">
                    (mín. {producto.stock_minimo ?? 5})
                  </span>
                </div>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-bold ${badgeStock.clases}`}
                >
                  <IconoStock className="w-3.5 h-3.5" />
                  {badgeStock.texto}
                </span>
              </div>

              {/* Botones rápidos de inventario en modal */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                <Button
                  type="button"
                  disabled={!disponible || estaProcesando}
                  onClick={() =>
                    onOperacionInventario(producto.id, {
                      tipo: 'salida',
                      cantidad: 1,
                      motivo: 'Compra rápida desde modal de detalle',
                    })
                  }
                  className="rounded-xl py-2.5 text-xs font-bold"
                >
                  <ShoppingBag className="w-4 h-4" />
                  {disponible ? 'Compra rápida (-1)' : 'Agotado'}
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  disabled={estaProcesando}
                  onClick={() =>
                    onOperacionInventario(producto.id, {
                      tipo: 'entrada',
                      cantidad: 5,
                      motivo: 'Reposición rápida (+5) desde detalle',
                    })
                  }
                  className="rounded-xl py-2.5 text-xs font-bold"
                >
                  <PlusCircle className="w-4 h-4 text-emerald-600" />
                  Reponer stock (+5)
                </Button>
              </div>
            </div>
          </div>

          {/* Sección: También te podría interesar */}
          <div className="pt-4 border-t border-slate-200">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm sm:text-base font-extrabold text-slate-900 inline-flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-500" />
                También te podría interesar
              </h3>
              {cargandoDetalle && (
                <span className="text-xs text-slate-400">
                  Calculando recomendaciones…
                </span>
              )}
            </div>

            {recomendaciones.length === 0 ? (
              <p className="text-xs text-slate-500 bg-slate-50 rounded-xl p-3 border border-slate-200">
                No hay otros productos relacionados con stock disponible en este momento.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {recomendaciones.map((rec) => {
                  const precioRec = Number(
                    rec.precio_final !== undefined ? rec.precio_final : rec.precio
                  );
                  return (
                    <div
                      key={rec.id}
                      className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-3 hover:border-indigo-300 hover:bg-white transition-all"
                    >
                      <div>
                        <div className="flex items-center gap-2.5 mb-2">
                          <img
                            src={rec.imagen}
                            alt={rec.nombre}
                            className="w-12 h-12 rounded-lg object-cover shrink-0 bg-slate-200"
                            onError={(e) => {
                              e.currentTarget.src = FALLBACK_IMG;
                            }}
                          />
                          <div className="min-w-0">
                            <h4 className="text-xs font-extrabold text-slate-900 truncate">
                              {rec.nombre}
                            </h4>
                            <p className="text-xs font-black text-[#273c9b]">
                              S/ {precioRec.toFixed(2)}
                            </p>
                          </div>
                        </div>
                        {rec.motivo_recomendacion && (
                          <span className="inline-block w-full rounded-md bg-indigo-50 border border-indigo-200/70 px-2 py-1 text-[10px] font-bold text-indigo-700 mb-2">
                            {rec.motivo_recomendacion}
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => onSeleccionarRecomendado(rec)}
                        className="inline-flex items-center justify-center gap-1 w-full rounded-lg bg-white border border-slate-200 hover:border-indigo-400 px-2.5 py-1.5 text-[11px] font-bold text-indigo-700 transition-colors cursor-pointer"
                      >
                        <span>Ver producto</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
