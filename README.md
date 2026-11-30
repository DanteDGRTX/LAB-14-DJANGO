# Laboratorio 14: Tienda Tecnológica SHOPY-DG

Evolución full-stack del proyecto **SHOPY-DG** del Laboratorio 13 empleando **ReactJS + Vite + Tailwind CSS + shadcn/ui** en el frontend y **Django + Django REST Framework + SQLite** en el backend (`catalogo_dante`).

## Nuevas funcionalidades implementadas (Laboratorio 14)

1. **Diseño responsivo y navegación móvil (`390px`, `768px`, `1280px`)**:
   - Menú hamburguesa desplegable en `Header.jsx` (`md:hidden`) con enlaces a Catálogo, Promociones, Recomendados e Inventario (con badge de alertas de stock bajo/agotado).
   - Grillas responsivas (`grid-cols-1 sm:grid-cols-2 lg:grid-cols-3`) y tablas con `overflow-x-auto`.

2. **Gestión de inventario transaccional**:
   - Campo `stock_minimo` (default=5) y propiedad `estado_inventario` (`agotado`, `bajo`, `disponible`) en `Producto`.
   - Modelo `MovimientoInventario` registrado en `admin.py` para auditar entradas, salidas y ajustes.
   - Endpoint `PATCH /api/productos/<id>/inventario/` con `@transaction.atomic` y `select_for_update()` que impide stock negativo.
   - Endpoint `GET /api/inventario/resumen/` con métricas KPI y movimientos recientes.
   - Componente `InventoryPanel.jsx` con KPIs, semáforo de stock, botones rápidos (`+5`, `-1`), ajuste manual e historial, además de compra rápida (`-1`) en `ProductCard.jsx`.

3. **Búsqueda avanzada, filtrado y vista de detalle**:
   - `GET /api/productos/` con `Q()` para `?search=`, `?categoria=`, `?solo_ofertas=true`, `?solo_disponibles=true` y `?orden=` (`nombre`, `precio_asc`, `precio_desc`, `descuento`, `popularidad`).
   - `GET /api/productos/<id>/` que incrementa `vistas` en 1.
   - Componentes `SearchFilterBar.jsx` (con debounce de 220ms en `App.jsx`) y `ProductDetailModal.jsx`.

4. **Elementos de marketing (promociones y descuentos)**:
   - Campos `en_promocion`, `descuento_porcentaje` (0–90), `etiqueta_promo` y propiedad `precio_final` con `Decimal` (`ROUND_HALF_UP`).
   - Componente `PromoBanner.jsx` con campaña activa, código de cupón copiable y botón de filtro `"Solo ofertas"`.
   - Badges `"-XX% OFF"`, precio original tachado y precio final destacado en `ProductCard.jsx`.

5. **Sistema de recomendación de productos**:
   - Campos `destacado` y `vistas` en `Producto`.
   - `GET /api/recomendaciones/` para portada (ponderando destacados, descuentos y popularidad, excluyendo agotados).
   - `GET /api/productos/<id>/recomendaciones/` basado en contenido (misma categoría, rango de precio ±35%, promociones y vistas) con `motivo_recomendacion`.
   - Componentes `RecommendationsSection.jsx` y bloque `"También te podría interesar"` en `ProductDetailModal.jsx`.

## Comandos de ejecución

### Backend (Django + DRF)
```powershell
cd "D:\LAB 14 DJANGO\backend"
python manage.py makemigrations
python manage.py migrate
python manage.py seed_shopy
python manage.py runserver
```

### Frontend (React + Vite)
```powershell
cd "D:\LAB 14 DJANGO\frontend"
npm install
npm run dev
```
