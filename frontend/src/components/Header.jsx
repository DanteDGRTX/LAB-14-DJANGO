import { useState } from 'react';
import {
  Menu,
  X,
  Sparkles,
  Tag,
  LayoutGrid,
  Boxes,
  AlertTriangle,
} from 'lucide-react';

export default function Header({ alertasStock = 0, soloOfertas = false, onIrOfertas }) {
  const [menuAbierto, setMenuAbierto] = useState(false);

  const cerrarMenu = () => setMenuAbierto(false);

  return (
    <header className="site-header sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200/80" id="inicio">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4">
        <a
          className="brand flex items-center gap-3 font-extrabold text-xl tracking-tight text-slate-900"
          href="#inicio"
          aria-label="SHOPY-DG, inicio"
          onClick={cerrarMenu}
        >
          <span className="brand-mark w-10 h-10 rounded-xl bg-[#273c9b] text-white grid place-items-center text-xl shadow-md shadow-indigo-900/25">
            S
          </span>
          <span>
            SHOPY<span className="brand-accent text-indigo-600">-DG</span>
            <small className="block text-[9px] tracking-[1.7px] text-slate-500 font-bold mt-0.5">
              TECNOLOGÍA PARA TODOS
            </small>
          </span>
        </a>

        {/* Navegación Desktop */}
        <nav
          className="hidden md:flex items-center gap-6 text-sm font-semibold text-slate-600"
          aria-label="Navegación principal"
        >
          <a
            href="#catalogo"
            className="inline-flex items-center gap-1.5 hover:text-indigo-600 transition-colors"
          >
            <LayoutGrid className="w-4 h-4 text-indigo-500" />
            Catálogo
          </a>
          <a
            href="#promociones"
            onClick={() => {
              if (onIrOfertas && !soloOfertas) onIrOfertas();
            }}
            className="inline-flex items-center gap-1.5 hover:text-indigo-600 transition-colors"
          >
            <Tag className="w-4 h-4 text-rose-500" />
            Promociones
          </a>
          <a
            href="#recomendados"
            className="inline-flex items-center gap-1.5 hover:text-indigo-600 transition-colors"
          >
            <Sparkles className="w-4 h-4 text-amber-500" />
            Recomendados
          </a>
          <a
            href="#inventario"
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-100 hover:bg-indigo-50 text-slate-800 hover:text-indigo-700 transition-colors"
          >
            <Boxes className="w-4 h-4 text-indigo-600" />
            <span>Inventario</span>
            {alertasStock > 0 && (
              <span
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-900 border border-amber-300"
                title={`${alertasStock} producto(s) con stock bajo o agotado`}
              >
                <AlertTriangle className="w-3 h-3 text-amber-600" />
                {alertasStock}
              </span>
            )}
          </a>
        </nav>

        {/* Botón Hamburguesa Móvil (md:hidden) */}
        <div className="flex items-center gap-2 md:hidden">
          {alertasStock > 0 && (
            <a
              href="#inventario"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300"
              aria-label={`${alertasStock} alertas de inventario`}
            >
              <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
              {alertasStock}
            </a>
          )}
          <button
            type="button"
            onClick={() => setMenuAbierto((prev) => !prev)}
            aria-expanded={menuAbierto}
            aria-controls="mobile-nav-shopy"
            aria-label={menuAbierto ? 'Cerrar menú de navegación' : 'Abrir menú de navegación'}
            className="inline-flex items-center justify-center p-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
          >
            {menuAbierto ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Menú desplegable móvil (md:hidden) */}
      {menuAbierto && (
        <nav
          id="mobile-nav-shopy"
          aria-label="Navegación móvil"
          className="md:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-4 shadow-lg space-y-1.5"
        >
          <a
            href="#catalogo"
            onClick={cerrarMenu}
            className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-700"
          >
            <LayoutGrid className="w-4 h-4 text-indigo-600" />
            Catálogo
          </a>
          <a
            href="#promociones"
            onClick={() => {
              if (onIrOfertas && !soloOfertas) onIrOfertas();
              cerrarMenu();
            }}
            className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-700"
          >
            <Tag className="w-4 h-4 text-rose-500" />
            Promociones
          </a>
          <a
            href="#recomendados"
            onClick={cerrarMenu}
            className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-700"
          >
            <Sparkles className="w-4 h-4 text-amber-500" />
            Recomendados
          </a>
          <a
            href="#inventario"
            onClick={cerrarMenu}
            className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-700"
          >
            <span className="inline-flex items-center gap-2.5">
              <Boxes className="w-4 h-4 text-indigo-600" />
              Inventario
            </span>
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold ${
                alertasStock > 0
                  ? 'bg-amber-100 text-amber-900 border border-amber-300'
                  : 'bg-emerald-100 text-emerald-800'
              }`}
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              {alertasStock > 0 ? `${alertasStock} alertas` : 'Stock OK'}
            </span>
          </a>
        </nav>
      )}
    </header>
  );
}
