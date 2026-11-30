import { useState } from 'react';
import { Flame, Tag, Copy, Check, Sparkles } from 'lucide-react';
import { Button } from './ui/button';

export default function PromoBanner({
  soloOfertas,
  onToggleSoloOfertas,
  totalOfertas = 0,
}) {
  const [copiado, setCopiado] = useState(false);
  const cupon = 'SHOPYDG-TECH';

  const copiarCupon = () => {
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(cupon).catch(() => {});
    }
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2000);
  };

  return (
    <section
      id="promociones"
      aria-label="Campaña promocional SHOPY-DG"
      className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#172447] via-[#273c9b] to-indigo-600 text-white p-5 sm:p-7 shadow-xl shadow-indigo-950/15 mb-8"
    >
      <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="space-y-2.5 max-w-2xl">
          <div className="inline-flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider bg-rose-500 text-white shadow-sm">
              <Flame className="w-3.5 h-3.5" />
              Cyber Tech SHOPY-DG
            </span>
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-white/15 text-indigo-100 backdrop-blur-sm">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              Hasta 30% OFF en equipamiento seleccionado
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight leading-tight">
            Potencia tu setup con descuentos reales y stock en tiempo real
          </h2>
          <p className="text-sm sm:text-base text-indigo-100/90 leading-relaxed">
            Precios finales calculados automáticamente en tienda. Aprovecha las ofertas activas en laptops, monitores QHD, periféricos y audio profesional.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-stretch sm:items-center gap-3 shrink-0">
          {/* Cupón visible */}
          <div className="flex items-center justify-between gap-3 bg-white/10 border border-white/25 backdrop-blur-md rounded-xl px-4 py-2.5">
            <div>
              <span className="block text-[10px] uppercase tracking-widest text-indigo-200 font-bold">
                Cupón promocional
              </span>
              <code className="text-sm sm:text-base font-black tracking-wider text-amber-300">
                {cupon}
              </code>
            </div>
            <button
              type="button"
              onClick={copiarCupon}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-semibold text-white transition-colors cursor-pointer"
              title="Copiar código de cupón"
            >
              {copiado ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-300" />
                  <span>Copiado</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copiar</span>
                </>
              )}
            </button>
          </div>

          {/* Botón activar/desactivar filtro Solo ofertas */}
          <Button
            type="button"
            onClick={onToggleSoloOfertas}
            aria-pressed={soloOfertas}
            className={`px-5 py-3 rounded-xl font-bold text-sm shadow-md transition-all ${
              soloOfertas
                ? 'bg-amber-400 text-slate-950 hover:bg-amber-300'
                : 'bg-white text-[#1e3185] hover:bg-indigo-50'
            }`}
          >
            <Tag className="w-4 h-4" />
            {soloOfertas
              ? 'Mostrando solo ofertas (Ver todo)'
              : `Activar filtro "Solo ofertas"${totalOfertas ? ` (${totalOfertas})` : ''}`}
          </Button>
        </div>
      </div>
    </section>
  );
}
