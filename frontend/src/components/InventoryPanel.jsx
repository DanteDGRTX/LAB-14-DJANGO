import { useState } from 'react';
import {
  Boxes,
  PackageCheck,
  AlertTriangle,
  XCircle,
  Wallet,
  Plus,
  Minus,
  Sliders,
  History,
  ArrowUpRight,
  ArrowDownRight,
  RefreshCw,
} from 'lucide-react';
import { Button } from './ui/button';
import { getBadgeInventario } from './ProductCard';

export default function InventoryPanel({
  productos = [],
  resumen = null,
  onOperacionInventario,
  procesandoId,
}) {
  const [ajustes, setAjustes] = useState({});
  const [motivos, setMotivos] = useState({});
  const [mensajeFeedback, setMensajeFeedback] = useState(null);

  const totalProductos = resumen?.total_productos ?? productos.length;
  const unidadesTotales =
    resumen?.unidades_totales ??
    productos.reduce((acc, item) => acc + Number(item.stock || 0), 0);
  const stockBajo =
    resumen?.stock_bajo ??
    productos.filter((p) => p.estado_inventario === 'bajo').length;
  const agotados =
    resumen?.agotados ??
    productos.filter((p) => p.estado_inventario === 'agotado').length;
  const valorTotal = Number(resumen?.valor_total_inventario ?? 0);
  const movimientos = resumen?.movimientos_recientes ?? [];

  const ejecutarAccion = async (productoId, payload) => {
    setMensajeFeedback(null);
    try {
      await onOperacionInventario(productoId, payload);
      setMensajeFeedback({
        tipo: 'exito',
        texto: `Inventario actualizado correctamente (${payload.tipo.toUpperCase()}).`,
      });
    } catch (err) {
      setMensajeFeedback({
        tipo: 'error',
        texto: err.message || 'No se pudo actualizar el inventario.',
      });
    }
  };

  const handleAjusteManual = async (e, producto) => {
    e.preventDefault();
    const valorRaw = ajustes[producto.id];
    const cantidadNueva =
      valorRaw !== undefined && valorRaw !== ''
        ? Number(valorRaw)
        : Number(producto.stock);

    if (Number.isNaN(cantidadNueva) || cantidadNueva < 0) {
      setMensajeFeedback({
        tipo: 'error',
        texto: 'El stock ajustado debe ser un número entero mayor o igual a 0.',
      });
      return;
    }

    const motivoTexto =
      (motivos[producto.id] || '').trim() ||
      `Ajuste manual desde panel SHOPY-DG (${producto.stock} → ${cantidadNueva})`;

    await ejecutarAccion(producto.id, {
      tipo: 'ajuste',
      cantidad: cantidadNueva,
      motivo: motivoTexto,
    });
  };

  return (
    <section
      id="inventario"
      aria-label="Panel de gestión de inventario"
      className="mt-14 pt-10 border-t border-slate-200 space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-indigo-600">
            <Boxes className="w-4 h-4" />
            Control de Stock en Tiempo Real
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Panel de Inventario y Movimientos
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-slate-500">
          Operaciones atómicas con bloqueo transaccional y protección contra stock negativo.
        </p>
      </div>

      {/* Tarjetas KPI */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
        <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500 mb-1">
            <span>Total productos</span>
            <Boxes className="w-4 h-4 text-indigo-600" />
          </div>
          <strong className="text-2xl font-black text-slate-900">
            {totalProductos}
          </strong>
          <span className="block text-[11px] text-slate-400 mt-0.5">
            Ítems registrados
          </span>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500 mb-1">
            <span>Unidades totales</span>
            <PackageCheck className="w-4 h-4 text-emerald-600" />
          </div>
          <strong className="text-2xl font-black text-slate-900">
            {unidadesTotales}
          </strong>
          <span className="block text-[11px] text-slate-400 mt-0.5">
            En almacén SHOPY-DG
          </span>
        </div>

        <div className="rounded-2xl bg-amber-50/70 border border-amber-200 p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold text-amber-800 mb-1">
            <span>Stock bajo</span>
            <AlertTriangle className="w-4 h-4 text-amber-600" />
          </div>
          <strong className="text-2xl font-black text-amber-900">
            {stockBajo}
          </strong>
          <span className="block text-[11px] text-amber-700 mt-0.5">
            Requieren reposición
          </span>
        </div>

        <div className="rounded-2xl bg-rose-50/70 border border-rose-200 p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold text-rose-800 mb-1">
            <span>Agotados</span>
            <XCircle className="w-4 h-4 text-rose-600" />
          </div>
          <strong className="text-2xl font-black text-rose-900">
            {agotados}
          </strong>
          <span className="block text-[11px] text-rose-700 mt-0.5">
            Sin unidades (stock = 0)
          </span>
        </div>

        <div className="rounded-2xl bg-indigo-950 text-white p-4 shadow-sm sm:col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between text-xs font-bold text-indigo-200 mb-1">
            <span>Valor inventario</span>
            <Wallet className="w-4 h-4 text-amber-300" />
          </div>
          <strong className="text-xl sm:text-2xl font-black text-white">
            S/ {valorTotal.toFixed(2)}
          </strong>
          <span className="block text-[11px] text-indigo-300 mt-0.5">
            Valorizado a precio final
          </span>
        </div>
      </div>

      {/* Mensaje de estado de operación */}
      {mensajeFeedback && (
        <div
          role="status"
          className={`rounded-xl px-4 py-3 text-xs sm:text-sm font-semibold border ${
            mensajeFeedback.tipo === 'error'
              ? 'bg-rose-50 text-rose-800 border-rose-200'
              : 'bg-emerald-50 text-emerald-800 border-emerald-200'
          }`}
        >
          {mensajeFeedback.texto}
        </div>
      )}

      {/* Tabla de control de stock con overflow-x-auto */}
      <div className="rounded-2xl bg-white border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-4 sm:px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h3 className="text-base font-extrabold text-slate-900">
            Semáforo de Stock y Ajustes Rápidos
          </h3>
          <span className="text-xs text-slate-500">
            Botones rápidos (+5 / -1) y ajuste directo
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[760px]">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">Producto</th>
                <th className="py-3 px-3">Precio Final</th>
                <th className="py-3 px-3">Stock / Mín.</th>
                <th className="py-3 px-3">Semáforo</th>
                <th className="py-3 px-3">Acciones Rápidas</th>
                <th className="py-3 px-4">Ajuste Manual</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
              {productos.map((prod) => {
                const badge = getBadgeInventario(prod);
                const Icono = badge.Icono;
                const precioFinal = Number(
                  prod.precio_final !== undefined ? prod.precio_final : prod.precio
                );
                const ocupado = procesandoId === prod.id;

                return (
                  <tr
                    key={prod.id}
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900">{prod.nombre}</div>
                      <div className="text-xs text-slate-500">
                        {prod.categoria_nombre}
                      </div>
                    </td>
                    <td className="py-3 px-3 font-extrabold text-[#273c9b]">
                      S/ {precioFinal.toFixed(2)}
                    </td>
                    <td className="py-3 px-3">
                      <span className="font-black text-slate-900 text-sm">
                        {prod.stock}
                      </span>
                      <span className="text-xs text-slate-400">
                        {' '}
                        / mín. {prod.stock_minimo ?? 5}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${badge.clases}`}
                      >
                        <Icono className="w-3.5 h-3.5" />
                        {badge.texto}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <div className="inline-flex items-center gap-1.5">
                        <Button
                          type="button"
                          variant="emerald"
                          size="sm"
                          disabled={ocupado}
                          onClick={() =>
                            ejecutarAccion(prod.id, {
                              tipo: 'entrada',
                              cantidad: 5,
                              motivo: 'Entrada rápida (+5) desde panel',
                            })
                          }
                          title="Sumar 5 unidades al stock"
                        >
                          <Plus className="w-3.5 h-3.5" />5
                        </Button>
                        <Button
                          type="button"
                          variant="danger"
                          size="sm"
                          disabled={ocupado || Number(prod.stock) <= 0}
                          onClick={() =>
                            ejecutarAccion(prod.id, {
                              tipo: 'salida',
                              cantidad: 1,
                              motivo: 'Salida rápida (-1) desde panel',
                            })
                          }
                          title="Descontar 1 unidad del stock"
                        >
                          <Minus className="w-3.5 h-3.5" />1
                        </Button>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <form
                        onSubmit={(e) => handleAjusteManual(e, prod)}
                        className="flex items-center gap-1.5"
                      >
                        <input
                          type="number"
                          min="0"
                          aria-label={`Nuevo stock para ${prod.nombre}`}
                          placeholder={String(prod.stock)}
                          value={
                            ajustes[prod.id] !== undefined ? ajustes[prod.id] : ''
                          }
                          onChange={(e) =>
                            setAjustes((prev) => ({
                              ...prev,
                              [prod.id]: e.target.value,
                            }))
                          }
                          className="w-16 px-2 py-1.5 text-xs font-bold rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:border-indigo-500 focus:outline-none"
                        />
                        <input
                          type="text"
                          aria-label={`Motivo de ajuste para ${prod.nombre}`}
                          placeholder="Motivo (ej. Conteo físico)"
                          value={motivos[prod.id] || ''}
                          onChange={(e) =>
                            setMotivos((prev) => ({
                              ...prev,
                              [prod.id]: e.target.value,
                            }))
                          }
                          className="w-36 px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:border-indigo-500 focus:outline-none"
                        />
                        <Button
                          type="submit"
                          variant="outline"
                          size="sm"
                          disabled={ocupado}
                          className="rounded-lg text-xs"
                        >
                          <Sliders className="w-3 h-3" />
                          Ajustar
                        </Button>
                      </form>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Historial de movimientos recientes */}
      <div className="rounded-2xl bg-white border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-4 sm:px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h3 className="text-base font-extrabold text-slate-900 inline-flex items-center gap-2">
            <History className="w-4 h-4 text-indigo-600" />
            Historial Reciente de Movimientos
          </h3>
          <span className="text-xs text-slate-500">
            Últimas {movimientos.length} transacciones registradas
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[640px]">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">Fecha / Hora</th>
                <th className="py-3 px-3">Producto</th>
                <th className="py-3 px-3">Tipo</th>
                <th className="py-3 px-3">Cantidad</th>
                <th className="py-3 px-3">Transición Stock</th>
                <th className="py-3 px-4">Motivo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {movimientos.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-slate-400">
                    Aún no hay movimientos registrados.
                  </td>
                </tr>
              ) : (
                movimientos.map((mov) => {
                  const fechaFmt = mov.fecha
                    ? new Date(mov.fecha).toLocaleString('es-PE', {
                        dateStyle: 'short',
                        timeStyle: 'short',
                      })
                    : '—';

                  const badgeTipo =
                    mov.tipo === 'entrada'
                      ? {
                          clases: 'bg-emerald-50 text-emerald-700 border-emerald-200',
                          Icono: ArrowUpRight,
                          label: 'Entrada',
                        }
                      : mov.tipo === 'salida'
                      ? {
                          clases: 'bg-rose-50 text-rose-700 border-rose-200',
                          Icono: ArrowDownRight,
                          label: 'Salida',
                        }
                      : {
                          clases: 'bg-indigo-50 text-indigo-700 border-indigo-200',
                          Icono: RefreshCw,
                          label: 'Ajuste',
                        };
                  const IconoMov = badgeTipo.Icono;

                  return (
                    <tr key={mov.id} className="hover:bg-slate-50/70">
                      <td className="py-2.5 px-4 text-slate-500 whitespace-nowrap">
                        {fechaFmt}
                      </td>
                      <td className="py-2.5 px-3 font-bold text-slate-900">
                        {mov.producto_nombre}
                      </td>
                      <td className="py-2.5 px-3">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${badgeTipo.clases}`}
                        >
                          <IconoMov className="w-3 h-3" />
                          {badgeTipo.label}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 font-extrabold text-slate-800">
                        {mov.cantidad}
                      </td>
                      <td className="py-2.5 px-3 font-semibold text-slate-600">
                        {mov.stock_anterior} →{' '}
                        <strong className="text-slate-900">{mov.stock_nuevo}</strong>
                      </td>
                      <td className="py-2.5 px-4 text-slate-600">
                        {mov.motivo || '—'}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
