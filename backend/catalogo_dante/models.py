from decimal import Decimal, ROUND_HALF_UP
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models


class Categoria(models.Model):
    nombre = models.CharField(max_length=80, unique=True)
    descripcion = models.CharField(max_length=240, blank=True)

    class Meta:
        ordering = ['nombre']
        verbose_name = 'categoría'
        verbose_name_plural = 'categorías'

    def __str__(self):
        return self.nombre


class Producto(models.Model):
    nombre = models.CharField(max_length=120)
    descripcion = models.TextField()
    precio = models.DecimalField(max_digits=10, decimal_places=2)
    imagen = models.URLField(max_length=500)
    stock = models.PositiveIntegerField(default=0)
    stock_minimo = models.PositiveIntegerField(default=5)
    categoria = models.ForeignKey(
        Categoria,
        on_delete=models.PROTECT,
        related_name='productos',
    )

    # Elementos de marketing (promociones y descuentos)
    en_promocion = models.BooleanField(default=False)
    descuento_porcentaje = models.PositiveSmallIntegerField(
        default=0,
        validators=[MinValueValidator(0), MaxValueValidator(90)],
    )
    etiqueta_promo = models.CharField(max_length=60, blank=True, default='')

    # Sistema de recomendación y popularidad
    destacado = models.BooleanField(default=False)
    vistas = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ['nombre']

    def __str__(self):
        return self.nombre

    @property
    def estado_inventario(self):
        if self.stock <= 0:
            return 'agotado'
        if self.stock <= self.stock_minimo:
            return 'bajo'
        return 'disponible'

    @property
    def precio_final(self):
        precio_base = Decimal(str(self.precio or '0.00'))
        if self.en_promocion and self.descuento_porcentaje > 0:
            factor = (Decimal('100') - Decimal(str(self.descuento_porcentaje))) / Decimal('100')
            return (precio_base * factor).quantize(Decimal('0.01'), rounding=ROUND_HALF_UP)
        return precio_base.quantize(Decimal('0.01'), rounding=ROUND_HALF_UP)

    @property
    def ahorro_monto(self):
        precio_base = Decimal(str(self.precio or '0.00')).quantize(
            Decimal('0.01'),
            rounding=ROUND_HALF_UP,
        )
        return (precio_base - self.precio_final).quantize(
            Decimal('0.01'),
            rounding=ROUND_HALF_UP,
        )


class MovimientoInventario(models.Model):
    TIPO_ENTRADA = 'entrada'
    TIPO_SALIDA = 'salida'
    TIPO_AJUSTE = 'ajuste'

    TIPOS_MOVIMIENTO = [
        (TIPO_ENTRADA, 'Entrada'),
        (TIPO_SALIDA, 'Salida'),
        (TIPO_AJUSTE, 'Ajuste'),
    ]

    producto = models.ForeignKey(
        Producto,
        on_delete=models.CASCADE,
        related_name='movimientos',
    )
    tipo = models.CharField(max_length=20, choices=TIPOS_MOVIMIENTO)
    cantidad = models.PositiveIntegerField()
    stock_anterior = models.PositiveIntegerField()
    stock_nuevo = models.PositiveIntegerField()
    motivo = models.CharField(max_length=180, blank=True, default='')
    fecha = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-fecha', '-id']
        verbose_name = 'movimiento de inventario'
        verbose_name_plural = 'movimientos de inventario'

    def __str__(self):
        return (
            f'{self.producto.nombre} · {self.tipo} '
            f'({self.stock_anterior} -> {self.stock_nuevo})'
        )
