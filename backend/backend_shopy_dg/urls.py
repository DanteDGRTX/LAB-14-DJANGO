from django.contrib import admin
from django.urls import include, path
from rest_framework.decorators import api_view
from rest_framework.response import Response


@api_view(['GET'])
def api_root_view(request):
    base = request.build_absolute_uri('/')[:-1]
    return Response(
        {
            'proyecto': 'SHOPY-DG API REST · Laboratorio 14',
            'estado': 'activo',
            'frontend_react_url': 'http://localhost:5173',
            'endpoints': {
                'categorias': f'{base}/api/categorias/',
                'productos': f'{base}/api/productos/',
                'inventario_resumen': f'{base}/api/inventario/resumen/',
                'recomendaciones_portada': f'{base}/api/recomendaciones/',
                'admin_django': f'{base}/admin/',
            },
        }
    )


urlpatterns = [
    path('', api_root_view, name='api-root'),
    path('admin/', admin.site.urls),
    path('api/', include('catalogo_dante.urls')),
]
