from django.urls import path
from .views import (
    CategoriaListAPIView,
    InventarioResumenAPIView,
    ProductoDetailAPIView,
    ProductoInventarioUpdateAPIView,
    ProductoListAPIView,
    ProductoRecomendacionesAPIView,
    RecomendacionesPortadaAPIView,
)

urlpatterns = [
    path('categorias/', CategoriaListAPIView.as_view(), name='categorias-list'),
    path('productos/', ProductoListAPIView.as_view(), name='productos-list'),
    path('productos/<int:pk>/', ProductoDetailAPIView.as_view(), name='producto-detail'),
    path(
        'productos/<int:pk>/inventario/',
        ProductoInventarioUpdateAPIView.as_view(),
        name='producto-inventario',
    ),
    path(
        'productos/<int:pk>/recomendaciones/',
        ProductoRecomendacionesAPIView.as_view(),
        name='producto-recomendaciones',
    ),
    path('inventario/resumen/', InventarioResumenAPIView.as_view(), name='inventario-resumen'),
    path('recomendaciones/', RecomendacionesPortadaAPIView.as_view(), name='recomendaciones-portada'),
]
