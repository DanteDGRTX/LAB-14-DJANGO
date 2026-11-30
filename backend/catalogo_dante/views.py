from decimal import Decimal, ROUND_HALF_UP
from django.db import transaction
from django.db.models import F, Q
from django.shortcuts import get_object_or_404
from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Categoria, MovimientoInventario, Producto
from .serializers import (
    CategoriaSerializer,
    InventarioOperacionSerializer,
    MovimientoInventarioSerializer,
    ProductoSerializer,
)


class CategoriaListAPIView(generics.ListAPIView):
    queryset = Categoria.objects.all()
    serializer_class = CategoriaSerializer


class ProductoListAPIView(generics.ListAPIView):
    serializer_class = ProductoSerializer

    def get_queryset(self):
        queryset = Producto.objects.select_related('categoria').all()
        params = self.request.query_params

        search = params.get('search', '').strip()
        if search:
            queryset = queryset.filter(
                Q(nombre__icontains=search)
                | Q(descripcion__icontains=search)
                | Q(categoria__nombre__icontains=search)
                | Q(etiqueta_promo__icontains=search)
            )

        categoria = params.get('categoria', '').strip()
        if categoria and categoria.lower() != 'todas':
            if categoria.isdigit():
                queryset = queryset.filter(
                    Q(categoria_id=int(categoria)) | Q(categoria__nombre__iexact=categoria)
                )
            else:
                queryset = queryset.filter(categoria__nombre__iexact=categoria)

        solo_ofertas = params.get('solo_ofertas', '').strip().lower()
        if solo_ofertas in ('true', '1', 'si', 'yes'):
            queryset = queryset.filter(en_promocion=True, descuento_porcentaje__gt=0)

        solo_disponibles = params.get('solo_disponibles', '').strip().lower()
        if solo_disponibles in ('true', '1', 'si', 'yes'):
            queryset = queryset.filter(stock__gt=0)

        orden = params.get('orden', 'nombre').strip().lower()
        if orden == 'descuento':
            return queryset.order_by('-en_promocion', '-descuento_porcentaje', 'nombre')
        if orden == 'popularidad':
            return queryset.order_by('-vistas', '-destacado', 'nombre')
        if orden in ('precio_asc', 'precio_desc'):
            productos = list(queryset)
            reverso = orden == 'precio_desc'
            productos.sort(key=lambda item: (item.precio_final, item.nombre.lower()), reverse=reverso)
            return productos

        return queryset.order_by('nombre')


class ProductoDetailAPIView(APIView):
    def get(self, request, pk):
        producto = get_object_or_404(Producto.objects.select_related('categoria'), pk=pk)
        Producto.objects.filter(pk=producto.pk).update(vistas=F('vistas') + 1)
        producto.refresh_from_db()
        serializer = ProductoSerializer(producto)
        return Response(serializer.data, status=status.HTTP_200_OK)


class ProductoInventarioUpdateAPIView(APIView):
    @transaction.atomic
    def patch(self, request, pk):
        producto = (
            Producto.objects.select_for_update()
            .select_related('categoria')
            .filter(pk=pk)
            .first()
        )
        if not producto:
            return Response(
                {'detail': 'Producto no encontrado.'},
                status=status.HTTP_404_NOT_FOUND,
            )

        serializer = InventarioOperacionSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        datos = serializer.validated_data

        tipo = datos['tipo']
        cantidad = datos['cantidad']
        motivo = datos.get('motivo', '').strip()
        stock_anterior = producto.stock

        if tipo == MovimientoInventario.TIPO_ENTRADA:
            stock_nuevo = stock_anterior + cantidad
            cantidad_registrada = cantidad
            motivo_final = motivo or f'Ingreso de +{cantidad} unidades'
        elif tipo == MovimientoInventario.TIPO_SALIDA:
            if stock_anterior - cantidad < 0:
                return Response(
                    {
                        'detail': (
                            f'Stock insuficiente para "{producto.nombre}". '
                            f'Disponible: {stock_anterior} unidades.'
                        ),
                        'error': 'No se permite stock negativo.',
                    },
                    status=status.HTTP_400_BAD_REQUEST,
                )
            stock_nuevo = stock_anterior - cantidad
            cantidad_registrada = cantidad
            motivo_final = motivo or f'Salida / venta de {cantidad} unidad(es)'
        else:
            stock_nuevo = cantidad
            cantidad_registrada = abs(stock_nuevo - stock_anterior)
            motivo_final = motivo or f'Ajuste manual a {stock_nuevo} unidades'

        producto.stock = stock_nuevo
        campos_actualizar = ['stock']
        if 'stock_minimo' in datos:
            producto.stock_minimo = datos['stock_minimo']
            campos_actualizar.append('stock_minimo')
        producto.save(update_fields=campos_actualizar)

        movimiento = MovimientoInventario.objects.create(
            producto=producto,
            tipo=tipo,
            cantidad=cantidad_registrada,
            stock_anterior=stock_anterior,
            stock_nuevo=stock_nuevo,
            motivo=motivo_final,
        )

        producto_data = ProductoSerializer(producto).data
        movimiento_data = MovimientoInventarioSerializer(movimiento).data
        return Response(
            {
                **producto_data,
                'producto': producto_data,
                'movimiento': movimiento_data,
            },
            status=status.HTTP_200_OK,
        )

    def post(self, request, pk):
        return self.patch(request, pk)


class InventarioResumenAPIView(APIView):
    def get(self, request):
        productos = list(Producto.objects.select_related('categoria').all())
        total_productos = len(productos)
        unidades_totales = sum(p.stock for p in productos)
        agotados = sum(1 for p in productos if p.stock <= 0)
        stock_bajo = sum(1 for p in productos if 0 < p.stock <= p.stock_minimo)
        disponibles = sum(1 for p in productos if p.stock > p.stock_minimo)

        valor_total = sum(
            (p.precio_final * Decimal(str(p.stock)) for p in productos),
            Decimal('0.00'),
        ).quantize(Decimal('0.01'), rounding=ROUND_HALF_UP)

        movimientos = MovimientoInventario.objects.select_related(
            'producto', 'producto__categoria'
        ).all()[:15]

        return Response(
            {
                'total_productos': total_productos,
                'unidades_totales': unidades_totales,
                'stock_bajo': stock_bajo,
                'agotados': agotados,
                'disponibles': disponibles,
                'alertas_totales': stock_bajo + agotados,
                'valor_total_inventario': str(valor_total),
                'movimientos_recientes': MovimientoInventarioSerializer(
                    movimientos, many=True
                ).data,
            },
            status=status.HTTP_200_OK,
        )


class RecomendacionesPortadaAPIView(APIView):
    def get(self, request):
        try:
            limite = max(1, min(int(request.query_params.get('limit', 4)), 12))
        except ValueError:
            limite = 4

        candidatos = list(
            Producto.objects.select_related('categoria').filter(stock__gt=0)
        )

        evaluados = []
        for prod in candidatos:
            puntaje = 0.0
            razones = []

            if prod.destacado:
                puntaje += 40.0
                razones.append('Destacado SHOPY-DG')

            if prod.en_promocion and prod.descuento_porcentaje > 0:
                puntaje += 25.0 + float(prod.descuento_porcentaje) * 0.6
                razones.append(f'-{prod.descuento_porcentaje}% OFF activo')

            if prod.vistas > 0:
                puntaje += min(float(prod.vistas), 80.0) * 0.5
                if prod.vistas >= 40:
                    razones.append(f'Alta demanda ({prod.vistas} vistas)')

            if prod.estado_inventario == 'disponible':
                puntaje += 5.0

            if not razones:
                razones.append('Selección recomendada para ti')

            prod.motivo_recomendacion = ' · '.join(razones[:2])
            evaluados.append((puntaje, prod.vistas, prod))

        evaluados.sort(key=lambda item: (item[0], item[1]), reverse=True)
        seleccion = [item[2] for item in evaluados[:limite]]
        return Response(
            ProductoSerializer(seleccion, many=True).data,
            status=status.HTTP_200_OK,
        )


class ProductoRecomendacionesAPIView(APIView):
    def get(self, request, pk):
        base = get_object_or_404(Producto.objects.select_related('categoria'), pk=pk)
        try:
            limite = max(1, min(int(request.query_params.get('limit', 3)), 8))
        except ValueError:
            limite = 3

        precio_base = base.precio_final
        rango_min = (precio_base * Decimal('0.65')).quantize(Decimal('0.01'))
        rango_max = (precio_base * Decimal('1.35')).quantize(Decimal('0.01'))

        candidatos = list(
            Producto.objects.select_related('categoria')
            .filter(stock__gt=0)
            .exclude(pk=base.pk)
        )

        evaluados = []
        for prod in candidatos:
            puntaje = 0.0
            motivos = []

            misma_categoria = prod.categoria_id == base.categoria_id
            precio_similar = rango_min <= prod.precio_final <= rango_max

            if misma_categoria:
                puntaje += 50.0
                motivos.append(f'Misma categoría ({prod.categoria.nombre})')

            if precio_similar:
                puntaje += 30.0
                motivos.append('Rango de precio similar (±35%)')

            if prod.en_promocion and prod.descuento_porcentaje > 0:
                puntaje += 18.0 + float(prod.descuento_porcentaje) * 0.4
                motivos.append(f'Oferta -{prod.descuento_porcentaje}% OFF')

            if prod.destacado:
                puntaje += 10.0

            puntaje += min(float(prod.vistas), 60.0) * 0.35
            if prod.vistas >= 45 and len(motivos) < 2:
                motivos.append('Popular en tienda')

            if not motivos:
                motivos.append('Complemento tecnológico recomendado')

            prod.motivo_recomendacion = ' · '.join(motivos[:2])
            evaluados.append((puntaje, prod.vistas, prod))

        evaluados.sort(key=lambda item: (item[0], item[1]), reverse=True)
        seleccion = [item[2] for item in evaluados[:limite]]
        return Response(
            ProductoSerializer(seleccion, many=True).data,
            status=status.HTTP_200_OK,
        )
