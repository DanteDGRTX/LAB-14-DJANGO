from decimal import Decimal
from django.core.management.base import BaseCommand
from catalogo_dante.models import Categoria, MovimientoInventario, Producto


CATEGORIAS_SHOPY = [
    (
        'Laptops',
        'Equipos portátiles de alto rendimiento para desarrollo, estudio, diseño y gaming.',
    ),
    (
        'Accesorios',
        'Periféricos ergonómicos, teclados mecánicos, mouses y hubs USB-C de productividad.',
    ),
    (
        'Monitores',
        'Pantallas UltraHD 4K, QHD e IPS con alta tasa de refresco para creadores y gamers.',
    ),
    (
        'Audio y Streaming',
        'Audífonos con cancelación activa de ruido, micrófonos condensadores y cámaras Full HD.',
    ),
]

PRODUCTOS_SHOPY = [
    {
        'nombre': 'Laptop Pro X 16"',
        'descripcion': (
            'Equipo portátil profesional con procesador de 12 núcleos, 16 GB de RAM DDR5, '
            'SSD NVMe de 1 TB y pantalla Retina antirreflejo ideal para ingeniería y desarrollo.'
        ),
        'precio': Decimal('4500.00'),
        'stock': 9,
        'stock_minimo': 5,
        'categoria': 'Laptops',
        'imagen': 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=85',
        'en_promocion': True,
        'descuento_porcentaje': 20,
        'etiqueta_promo': 'Cyber SHOPY',
        'destacado': True,
        'vistas': 96,
    },
    {
        'nombre': 'Laptop Ultraligera Zen 14"',
        'descripcion': (
            'Portátil compacto de 1.1 kg con chasis de magnesio, batería de 15 horas, '
            '16 GB RAM y almacenamiento SSD de 512 GB para movilidad y productividad diaria.'
        ),
        'precio': Decimal('3299.00'),
        'stock': 3,
        'stock_minimo': 5,
        'categoria': 'Laptops',
        'imagen': 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=800&q=85',
        'en_promocion': True,
        'descuento_porcentaje': 15,
        'etiqueta_promo': 'Pack Estudiante',
        'destacado': True,
        'vistas': 74,
    },
    {
        'nombre': 'Laptop Gamer Nitro RTX',
        'descripcion': (
            'Notebook gamer con tarjeta gráfica RTX dedicada de 8 GB, pantalla 165 Hz FHD, '
            'sistema de refrigeración dual y teclado retroiluminado RGB.'
        ),
        'precio': Decimal('4890.00'),
        'stock': 7,
        'stock_minimo': 4,
        'categoria': 'Laptops',
        'imagen': 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=800&q=85',
        'en_promocion': False,
        'descuento_porcentaje': 0,
        'etiqueta_promo': '',
        'destacado': True,
        'vistas': 82,
    },
    {
        'nombre': 'Mouse Inalámbrico Pro Master',
        'descripcion': (
            'Mouse ergonómico de alta precisión (8000 DPI) con desplazamiento electromagnético, '
            'conexión Bluetooth/USB y batería recargable USB-C.'
        ),
        'precio': Decimal('120.00'),
        'stock': 24,
        'stock_minimo': 6,
        'categoria': 'Accesorios',
        'imagen': 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=800&q=85',
        'en_promocion': True,
        'descuento_porcentaje': 25,
        'etiqueta_promo': 'Oferta Flash',
        'destacado': True,
        'vistas': 110,
    },
    {
        'nombre': 'Teclado Mecánico RGB Compact 75%',
        'descripcion': (
            'Teclado mecánico hot-swappable con switches táctiles silenciosos, estructura '
            'gasket mount, keycaps PBT y triple modo de conexión.'
        ),
        'precio': Decimal('249.00'),
        'stock': 14,
        'stock_minimo': 5,
        'categoria': 'Accesorios',
        'imagen': 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=85',
        'en_promocion': True,
        'descuento_porcentaje': 10,
        'etiqueta_promo': 'Favorito Gamer',
        'destacado': False,
        'vistas': 63,
    },
    {
        'nombre': 'Monitor UltraWide Curvo 34" QHD',
        'descripcion': (
            'Monitor panorámico 21:9 WQHD (3440x1440) con panel IPS de 144 Hz, 99% sRGB, '
            'USB-C Power Delivery de 65W y soporte ajustable en altura.'
        ),
        'precio': Decimal('1899.00'),
        'stock': 2,
        'stock_minimo': 5,
        'categoria': 'Monitores',
        'imagen': 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=800&q=85',
        'en_promocion': True,
        'descuento_porcentaje': 30,
        'etiqueta_promo': 'Liquidación Pro',
        'destacado': True,
        'vistas': 88,
    },
    {
        'nombre': 'Monitor Studio 27" 4K IPS',
        'descripcion': (
            'Pantalla 4K UHD calibrada de fábrica con HDR400, cobertura DCI-P3 del 95% '
            'y bordes ultradelgados para edición de video, fotografía y programación.'
        ),
        'precio': Decimal('1450.00'),
        'stock': 11,
        'stock_minimo': 4,
        'categoria': 'Monitores',
        'imagen': 'https://images.unsplash.com/photo-1547119957-637f8679db1e?auto=format&fit=crop&w=800&q=85',
        'en_promocion': False,
        'descuento_porcentaje': 0,
        'etiqueta_promo': '',
        'destacado': False,
        'vistas': 47,
    },
    {
        'nombre': 'Audífonos Studio ANC Wireless',
        'descripcion': (
            'Audífonos circumaurales con cancelación híbrida de ruido activa, audio Hi-Res, '
            '40 horas de autonomía y micrófonos con reducción de viento por IA.'
        ),
        'precio': Decimal('599.00'),
        'stock': 0,
        'stock_minimo': 5,
        'categoria': 'Audio y Streaming',
        'imagen': 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=85',
        'en_promocion': True,
        'descuento_porcentaje': 20,
        'etiqueta_promo': 'Super Oferta',
        'destacado': True,
        'vistas': 105,
    },
    {
        'nombre': 'Micrófono Condensador USB Podcaster',
        'descripcion': (
            'Micrófono cardioide profesional de 24-bit/96kHz con filtro antipop integrado, '
            'salida de monitoreo sin latencia y brazo articulado de escritorio.'
        ),
        'precio': Decimal('389.00'),
        'stock': 12,
        'stock_minimo': 5,
        'categoria': 'Audio y Streaming',
        'imagen': 'https://images.unsplash.com/photo-1590602847861-f357a9332bbc?auto=format&fit=crop&w=800&q=85',
        'en_promocion': True,
        'descuento_porcentaje': 15,
        'etiqueta_promo': 'Creator Week',
        'destacado': False,
        'vistas': 52,
    },
]


class Command(BaseCommand):
    help = 'Carga categorías, productos tecnológicos y movimientos iniciales de SHOPY-DG (Lab 14).'

    def handle(self, *args, **options):
        mapa_categorias = {}
        for nombre, descripcion in CATEGORIAS_SHOPY:
            cat, _ = Categoria.objects.update_or_create(
                nombre=nombre,
                defaults={'descripcion': descripcion},
            )
            mapa_categorias[nombre] = cat

        for item in PRODUCTOS_SHOPY:
            categoria = mapa_categorias[item['categoria']]
            producto, creado = Producto.objects.update_or_create(
                nombre=item['nombre'],
                defaults={
                    'descripcion': item['descripcion'],
                    'precio': item['precio'],
                    'stock': item['stock'],
                    'stock_minimo': item['stock_minimo'],
                    'categoria': categoria,
                    'imagen': item['imagen'],
                    'en_promocion': item['en_promocion'],
                    'descuento_porcentaje': item['descuento_porcentaje'],
                    'etiqueta_promo': item['etiqueta_promo'],
                    'destacado': item['destacado'],
                    'vistas': item['vistas'],
                },
            )
            if creado or not producto.movimientos.exists():
                MovimientoInventario.objects.create(
                    producto=producto,
                    tipo=MovimientoInventario.TIPO_ENTRADA if producto.stock > 0 else MovimientoInventario.TIPO_AJUSTE,
                    cantidad=producto.stock,
                    stock_anterior=0,
                    stock_nuevo=producto.stock,
                    motivo='Carga inicial del catálogo SHOPY-DG (seed_shopy)',
                )

        self.stdout.write(
            self.style.SUCCESS(
                f'Seed completado: {Categoria.objects.count()} categorías y '
                f'{Producto.objects.count()} productos cargados en SHOPY-DG.'
            )
        )
