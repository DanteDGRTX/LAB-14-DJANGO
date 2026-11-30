import { Sparkles, Eye, ShoppingBag, Tag } from 'lucide-react';
import { Button } from './ui/button';
import { getBadgeInventario } from './ProductCard';

const FALLBACK_IMG =
  'https://placehold.co/800x560/e2e8f0/475569?text=SHOPY-DG';

export default function RecommendationsSection({
  recomendados = [],
  onVerDetalle,
  onCompraRapida,
  procesandoId,
}) {
  if (!recomendados || recomendados.length === 0) return null;

  return (
    <section
      id="recomendados"
      aria-label="Productos recomendados para ti"
      className="mb-10"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-indigo-600">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            Motor de Recomendación Inteligente
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Recomendados para ti en SHOPY-DG
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-slate-500">
          Ponderados por destacados, descuentos activos, popularidad y disponibilidad inmediata.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {recomendados.map((prod) => {
          const tienePromo =
            Boolean(prod.en_promocion) && Number(prod.descuento_porcentaje) > 0;
          const precioOriginal = Number(prod.precio || 0);
          const precioFinal = Number(
            prod.precio_final !== undefined ? prod.precio_final : prod.precio
          );
          const badgeStock = getBadgeInventario(prod);
          const disponible = Number(prod.stock) > 0;

          return (
            <article
              key={prod.id}
              className="flex flex-col justify-between rounded-2xl border border-indigo-100 bg-gradient-to-b from-white to-indigo-50/30 p-4 shadow-sm hover:shadow-md transition-all"
            >
              <div>
                <div className="relative h-36 rounded-xl overflow-hidden bg-slate-100 mb-3">
                  <img
                    src={prod.imagen}
                    alt={prod.nombre}
                    className="w-full h-full object-cover"
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_IMG;
                    }}
                  />
                  {tienePromo && (
                    <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-rose-600 text-white px-2.5 py-0.5 text-[11px] font-extrabold shadow">
                      <Tag className="w-3 h-3" />-{prod.descuento_porcentaje}% OFF
                    </span>
                  )}
                  <span className="absolute bottom-2 left-2.5 rounded-full bg-white/95 px-2.5 py-0.5 text-[10px] font-bold text-[#273c9b]">
                    {prod.categoria_nombre}
                  </span>
                </div>

                {prod.motivo_recomendacion && (
                  <span className="inline-flex items-center gap-1 rounded-lg bg-amber-50 border border-amber-200 px-2.5 py-1 text-[11px] font-bold text-amber-900 mb-2">
                    <Sparkles className="w-3 h-3 text-amber-600 shrink-0" />
                    <span className="line-clamp-1">{prod.motivo_recomendacion}</span>
                  </span>
                )}

                <h3 className="text-sm font-extrabold text-slate-900 line-clamp-1">
                  {prod.nombre}
                </h3>
              </div>

              <div className="pt-3 mt-3 border-t border-slate-200/70 space-y-2.5">
                <div className="flex items-baseline justify-between gap-2">
                  <div>
                    <strong className="text-base font-black text-[#273c9b]">
                      S/ {precioFinal.toFixed(2)}
                    </strong>
                    {tienePromo && (
                      <span className="ml-1.5 text-[11px] text-slate-400 line-through">
                        S/ {precioOriginal.toFixed(2)}
                      </span>
                    )}
                  </div>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${badgeStock.clases}`}
                  >
                    {badgeStock.texto}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-1.5">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => onVerDetalle(prod)}
                    className="rounded-xl text-[11px] py-1.5"
                  >
                    <Eye className="w-3 h-3" />
                    Detalle
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    disabled={!disponible || procesandoId === prod.id}
                    onClick={() => onCompraRapida(prod)}
                    className="rounded-xl text-[11px] py-1.5"
                  >
                    <ShoppingBag className="w-3 h-3" />
                    -1
                  </Button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
