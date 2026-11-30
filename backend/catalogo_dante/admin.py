from django.contrib import admin
from .models import Categoria, MovimientoInventario, Producto


@admin.register(Categoria)
class CategoriaAdmin(admin.ModelAdmin):
    list_display = ('nombre', 'descripcion')
    search_fields = ('nombre',)


@admin.register(Producto)
class ProductoAdmin(admin.ModelAdmin):
    list_display = (
        'nombre',
        'categoria',
        'precio',
        'precio_final',
        'stock',
        'stock_minimo',
        'estado_inventario',
        'en_promocion',
        'descuento_porcentaje',
        'destacado',
        'vistas',
    )
    list_filter = ('categoria', 'en_promocion', 'destacado')
    search_fields = ('nombre', 'descripcion', 'etiqueta_promo')


@admin.register(MovimientoInventario)
class MovimientoInventarioAdmin(admin.ModelAdmin):
    list_display = (
        'fecha',
        'producto',
        'tipo',
        'cantidad',
        'stock_anterior',
        'stock_nuevo',
        'motivo',
    )
    list_filter = ('tipo', 'fecha', 'producto__categoria')
    search_fields = ('producto__nombre', 'motivo')
    readonly_fields = ('fecha',)
