from rest_framework import serializers
from .models import Categoria, MovimientoInventario, Producto


class CategoriaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Categoria
        fields = ('id', 'nombre', 'descripcion')


class ProductoSerializer(serializers.ModelSerializer):
    categoria_nombre = serializers.CharField(source='categoria.nombre', read_only=True)
    estado_inventario = serializers.ReadOnlyField()
    precio_final = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    ahorro_monto = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    motivo_recomendacion = serializers.SerializerMethodField()

    class Meta:
        model = Producto
        fields = (
            'id',
            'nombre',
            'descripcion',
            'precio',
            'precio_final',
            'ahorro_monto',
            'imagen',
            'stock',
            'stock_minimo',
            'estado_inventario',
            'categoria',
            'categoria_nombre',
            'en_promocion',
            'descuento_porcentaje',
            'etiqueta_promo',
            'destacado',
            'vistas',
            'motivo_recomendacion',
        )

    def get_motivo_recomendacion(self, obj):
        return getattr(obj, 'motivo_recomendacion', '')


class MovimientoInventarioSerializer(serializers.ModelSerializer):
    producto_nombre = serializers.CharField(source='producto.nombre', read_only=True)
    categoria_nombre = serializers.CharField(source='producto.categoria.nombre', read_only=True)

    class Meta:
        model = MovimientoInventario
        fields = (
            'id',
            'producto',
            'producto_nombre',
            'categoria_nombre',
            'tipo',
            'cantidad',
            'stock_anterior',
            'stock_nuevo',
            'motivo',
            'fecha',
        )


class InventarioOperacionSerializer(serializers.Serializer):
    tipo = serializers.ChoiceField(choices=MovimientoInventario.TIPOS_MOVIMIENTO)
    cantidad = serializers.IntegerField(min_value=0)
    motivo = serializers.CharField(max_length=180, required=False, allow_blank=True, default='')
    stock_minimo = serializers.IntegerField(min_value=0, required=False)

    def validate(self, attrs):
        tipo = attrs.get('tipo')
        cantidad = attrs.get('cantidad', 0)
        if tipo in (MovimientoInventario.TIPO_ENTRADA, MovimientoInventario.TIPO_SALIDA) and cantidad <= 0:
            raise serializers.ValidationError(
                {'cantidad': 'La cantidad para entradas o salidas debe ser al menos 1.'}
            )
        return attrs
