import {
  Eye,
  ShoppingBag,
  Sparkles,
  Tag,
  AlertTriangle,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { Button } from './ui/button';

const FALLBACK_IMG =
  'https://placehold.co/800x560/e2e8f0/475569?text=SHOPY-DG';

export function getBadgeInventario(producto) {
  const estado =
    producto.estado_inventario ||
    (Number(producto.stock) <= 0
      ? 'agotado'
      : Number(producto.stock) <= Number(producto.stock_minimo ?? 5)
      ? 'bajo'
      : 'disponible');

  if (estado === 'agotado') {
    return {
      estado: 'agotado',
      texto: 'Agotado',
      clases: 'bg-rose-50 text-rose-700 border border-rose-200',
      Icono: XCircle,
    };
  }
  if (estado === 'bajo') {
    return {
      estado: 'bajo',
      texto: `Stock bajo (${producto.stock})`,
      clases: 'bg-amber-50 text-amber-800 border border-amber-300',
      Icono: AlertTriangle,
    };
  }
  return {
    estado: 'disponible',
    texto: `${producto.stock} disponibles`,
    clases: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    Icono: CheckCircle2,
  };
}

export default function ProductCard({
  producto,
  onVerDetalle,
  onCompraRapida,
  procesandoId,
}) {
  const disponible = Number(producto.stock) > 0;
  const tienePromo =
    Boolean(producto.en_promocion) && Number(producto.descuento_porcentaje) > 0;
  const precioOriginal = Number(producto.precio || 0);
  const precioFinal = Number(
    producto.precio_final !== undefined ? producto.precio_final : producto.precio
  );
  const ahorro = Math.max(0, precioOriginal - precioFinal);
  const badgeStock = getBadgeInventario(producto);
  const IconoStock = badgeStock.Icono;
  const estaProcesando = procesandoId === producto.id;

  return (
    <article className="product-card group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-200">
      <div>
        {/* Imagen y badges superiores */}
        <div className="relative h-52 bg-slate-100 overflow-hidden">
          <img
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            src={producto.imagen}
            alt={producto.nombre}
            loading="lazy"
            onError={(event) => {
              event.currentTarget.src = FALLBACK_IMG;
            }}
          />

          {/* Categoría */}
          <span className="absolute left-3.5 top-3.5 rounded-full bg-white/95 backdrop-blur px-3 py-1 text-[11px] font-bold text-[#273c9b] shadow-sm">
            {producto.categoria_nombre || producto.categoria}
          </span>

          {/* Badge de descuento -XX% OFF */}
          {tienePromo && (
            <div className="absolute right-3.5 top-3.5 flex flex-col items-end gap-1">
              <span className="inline-flex items-center gap-1 rounded-full bg-rose-600 text-white px-3 py-1 text-xs font-extrabold shadow-md">
                <Tag className="w-3 h-3" />-{producto.descuento_porcentaje}% OFF
              </span>
              {producto.etiqueta_promo && (
                <span className="rounded-full bg-amber-400 text-slate-950 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide shadow">
                  {producto.etiqueta_promo}
                </span>
              )}
            </div>
          )}

          {/* Indicador de vistas y destacado */}
          <div className="absolute bottom-2.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
            {producto.destacado ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-indigo-950/80 text-amber-300 backdrop-blur px-2.5 py-0.5 text-[10px] font-bold">
                <Sparkles className="w-3 h-3" />
                Destacado
              </span>
            ) : (
              <span />
            )}
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-900/75 text-white backdrop-blur px-2.5 py-0.5 text-[10px] font-semibold">
              <Eye className="w-3 h-3" />
              {producto.vistas ?? 0} vistas
            </span>
          </div>
        </div>

        {/* Contenido */}
        <div className="p-4 sm:p-5 pb-3">
          {producto.motivo_recomendacion && (
            <div className="mb-2 inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 border border-indigo-200/80 px-2.5 py-1 text-[11px] font-bold text-indigo-700">
              <Sparkles className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
              <span className="line-clamp-1">{producto.motivo_recomendacion}</span>
            </div>
          )}

          <h3 className="text-base sm:text-lg font-extrabold text-slate-900 leading-snug mb-1.5 line-clamp-1">
            {producto.nombre}
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 line-clamp-2 leading-relaxed min-h-[2.5rem]">
            {producto.descripcion}
          </p>
        </div>
      </div>

      {/* Pie de tarjeta: Precios, semáforo de stock y acciones */}
      <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-2 space-y-3">
        <div className="flex items-end justify-between gap-2 pt-3 border-t border-slate-100">
          <div>
            <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
              {tienePromo ? 'Precio oferta' : 'Precio'}
            </span>
            <div className="flex items-baseline gap-2 flex-wrap">
              <strong className="text-lg sm:text-xl font-black text-[#273c9b]">
                S/ {precioFinal.toFixed(2)}
              </strong>
              {tienePromo && (
                <span className="text-xs font-semibold text-slate-400 line-through">
                  S/ {precioOriginal.toFixed(2)}
                </span>
              )}
            </div>
            {tienePromo && ahorro > 0 && (
              <span className="inline-block text-[11px] font-bold text-rose-600">
                Ahorras S/ {ahorro.toFixed(2)}
              </span>
            )}
          </div>

          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${badgeStock.clases}`}
          >
            <IconoStock className="w-3.5 h-3.5 shrink-0" />
            {badgeStock.texto}
          </span>
        </div>

        {/* Botones de acción */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onVerDetalle && onVerDetalle(producto)}
            className="w-full rounded-xl py-2 text-xs font-bold"
          >
            <Eye className="w-3.5 h-3.5" />
            Ver detalle
          </Button>

          <Button
            type="button"
            variant={disponible ? 'default' : 'secondary'}
            size="sm"
            disabled={!disponible || estaProcesando}
            onClick={() => onCompraRapida && onCompraRapida(producto)}
            className="w-full rounded-xl py-2 text-xs font-bold"
            title={
              disponible
                ? 'Descontar 1 unidad del inventario'
                : 'Producto sin stock disponible'
            }
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            {estaProcesando
              ? 'Procesando…'
              : disponible
              ? 'Comprar (-1)'
              : 'Sin stock'}
          </Button>
        </div>
      </div>
    </article>
  );
}
