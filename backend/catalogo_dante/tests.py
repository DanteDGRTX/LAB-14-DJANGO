from decimal import Decimal
from django.test import TestCase
from rest_framework.test import APIClient
from .models import Categoria, MovimientoInventario, Producto


class CatalogoLab14Tests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.cat_laptops = Categoria.objects.create(
            nombre='Laptops',
            descripcion='Equipos portátiles de alto rendimiento.',
        )
        self.cat_accesorios = Categoria.objects.create(
            nombre='Accesorios',
            descripcion='Periféricos y complementos.',
        )
        self.p1 = Producto.objects.create(
            nombre='Laptop Pro X',
            descripcion='Portátil 16GB RAM SSD NVMe.',
            precio=Decimal('4500.00'),
            imagen='https://placehold.co/800x560',
            stock=8,
            stock_minimo=5,
            categoria=self.cat_laptops,
            en_promocion=True,
            descuento_porcentaje=20,
            etiqueta_promo='Cyber SHOPY',
            destacado=True,
            vistas=50,
        )
        self.p2 = Producto.objects.create(
            nombre='Laptop Ultraligera',
            descripcion='Portátil ultraligero de 14 pulgadas.',
            precio=Decimal('3400.00'),
            imagen='https://placehold.co/800x560',
            stock=3,
            stock_minimo=5,
            categoria=self.cat_laptops,
            en_promocion=False,
            descuento_porcentaje=0,
            destacado=False,
            vistas=25,
        )
        self.p3 = Producto.objects.create(
            nombre='Mouse Inalámbrico',
            descripcion='Mouse ergonómico recargable.',
            precio=Decimal('120.00'),
            imagen='https://placehold.co/800x560',
            stock=0,
            stock_minimo=5,
            categoria=self.cat_accesorios,
            en_promocion=True,
            descuento_porcentaje=15,
            etiqueta_promo='Flash',
            destacado=True,
            vistas=90,
        )

    def test_propiedades_producto(self):
        self.assertEqual(self.p1.precio_final, Decimal('3600.00'))
        self.assertEqual(self.p1.estado_inventario, 'disponible')
        self.assertEqual(self.p2.estado_inventario, 'bajo')
        self.assertEqual(self.p3.estado_inventario, 'agotado')

    def test_filtros_y_busqueda_productos(self):
        res_ofertas = self.client.get('/api/productos/?solo_ofertas=true')
        self.assertEqual(res_ofertas.status_code, 200)
        self.assertEqual(len(res_ofertas.json()), 2)

        res_disp = self.client.get('/api/productos/?solo_disponibles=true')
        self.assertEqual(len(res_disp.json()), 2)

        res_search = self.client.get('/api/productos/?search=Cyber')
        self.assertEqual(len(res_search.json()), 1)
        self.assertEqual(res_search.json()[0]['nombre'], 'Laptop Pro X')

    def test_detalle_incrementa_vistas(self):
        vistas_antes = self.p1.vistas
        res = self.client.get(f'/api/productos/{self.p1.id}/')
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.json()['vistas'], vistas_antes + 1)

    def test_patch_inventario_impide_stock_negativo(self):
        res_ok = self.client.patch(
            f'/api/productos/{self.p2.id}/inventario/',
            {'tipo': 'salida', 'cantidad': 2, 'motivo': 'Venta test'},
            format='json',
        )
        self.assertEqual(res_ok.status_code, 200)
        self.assertEqual(res_ok.json()['stock'], 1)
        self.assertEqual(MovimientoInventario.objects.count(), 1)

        res_fail = self.client.patch(
            f'/api/productos/{self.p2.id}/inventario/',
            {'tipo': 'salida', 'cantidad': 5, 'motivo': 'Intento negativo'},
            format='json',
        )
        self.assertEqual(res_fail.status_code, 400)

    def test_recomendaciones_excluyen_agotados(self):
        res_portada = self.client.get('/api/recomendaciones/')
        self.assertEqual(res_portada.status_code, 200)
        ids = [item['id'] for item in res_portada.json()]
        self.assertNotIn(self.p3.id, ids)

        res_contenido = self.client.get(f'/api/productos/{self.p1.id}/recomendaciones/')
        self.assertEqual(res_contenido.status_code, 200)
        data = res_contenido.json()
        self.assertEqual(len(data), 1)
        self.assertEqual(data[0]['id'], self.p2.id)
        self.assertTrue(len(data[0]['motivo_recomendacion']) > 0)
