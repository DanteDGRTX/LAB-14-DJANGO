import { Search, X, SlidersHorizontal, Tag, CheckCircle2, RotateCcw } from 'lucide-react';
import CategoryFilter from './CategoryFilter';
import { Button } from './ui/button';

export default function SearchFilterBar({
  categorias,
  busqueda,
  onChangeBusqueda,
  categoriaActual,
  onChangeCategoria,
  soloOfertas,
  onToggleSoloOfertas,
  soloDisponibles,
  onToggleSoloDisponibles,
  orden,
  onChangeOrden,
  onLimpiarFiltros,
  totalResultados,
  cargando,
}) {
  const hayFiltrosActivos =
    Boolean(busqueda.trim()) ||
    categoriaActual !== 'Todas' ||
    soloOfertas ||
    soloDisponibles ||
    orden !== 'nombre';

  return (
    <section
      aria-label="Búsqueda y filtrado de productos"
      className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 shadow-sm mb-6 space-y-4"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        {/* Buscador con debounce en App.jsx */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={busqueda}
            onChange={(e) => onChangeBusqueda(e.target.value)}
            placeholder="Buscar por nombre, descripción, categoría o etiqueta promo (ej. Cyber, RTX, 4K)…"
            aria-label="Buscar productos"
            className="w-full pl-10 pr-9 py-2.5 text-sm rounded-xl border border-slate-200 bg-slate-50/70 text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all"
          />
          {busqueda && (
            <button
              type="button"
              onClick={() => onChangeBusqueda('')}
              aria-label="Limpiar búsqueda"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Selector de ordenamiento y toggles rápidos */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onToggleSoloOfertas}
            aria-pressed={soloOfertas}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
              soloOfertas
                ? 'bg-rose-600 text-white border-rose-600 shadow-sm'
                : 'bg-white text-slate-700 border-slate-200 hover:border-rose-300 hover:bg-rose-50'
            }`}
          >
            <Tag className="w-3.5 h-3.5" />
            Solo ofertas
          </button>

          <button
            type="button"
            onClick={onToggleSoloDisponibles}
            aria-pressed={soloDisponibles}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
              soloDisponibles
                ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-300 hover:bg-emerald-50'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            Solo disponibles
          </button>

          <div className="inline-flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5">
            <SlidersHorizontal className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
            <label htmlFor="select-orden-shopy" className="text-xs font-semibold text-slate-500">
              Orden:
            </label>
            <select
              id="select-orden-shopy"
              value={orden}
              onChange={(e) => onChangeOrden(e.target.value)}
              className="text-xs font-bold text-slate-800 bg-transparent focus:outline-none cursor-pointer"
            >
              <option value="nombre">Nombre (A-Z)</option>
              <option value="precio_asc">Precio: menor a mayor</option>
              <option value="precio_desc">Precio: mayor a menor</option>
              <option value="descuento">Mayor descuento</option>
              <option value="popularidad">Popularidad (vistas)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Barra inferior: Categorías y resumen de resultados */}
      <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <CategoryFilter
          categorias={categorias}
          filtroActual={categoriaActual}
          setFiltro={onChangeCategoria}
        />

        <div className="flex items-center justify-between sm:justify-end gap-3 text-xs text-slate-500">
          <span className="font-semibold">
            {cargando
              ? 'Actualizando catálogo…'
              : `${totalResultados} ${totalResultados === 1 ? 'producto encontrado' : 'productos encontrados'}`}
          </span>
          {hayFiltrosActivos && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onLimpiarFiltros}
              className="text-xs px-3 py-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Limpiar
            </Button>
          )}
        </div>
      </div>
    </section>
  );
}
