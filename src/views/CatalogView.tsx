import React, { useState } from 'react';
import { Product, Category, ServiceType } from '../types';
import { ProductCard } from '../components/ProductCard';
import { ServiceModeBar } from '../components/ServiceModeBar';
import { Layers, Sparkles, Filter } from 'lucide-react';

interface CatalogViewProps {
  products: Product[];
  categories: Category[];
  searchQuery: string;
  selectedCategory: string | null;
  onSelectCategory: (catId: string | null) => void;
  onOpenDetail: (p: Product) => void;
  onAddToCart: (p: Product) => void;
  serviceType: ServiceType;
  onChangeServiceType: (type: ServiceType) => void;
  tableNumber: string;
  onChangeTableNumber: (tableNum: string) => void;
  onOpenQrModal: () => void;
  deliveryAddress?: string;
  onChangeDeliveryAddress?: (addr: string) => void;
}

export const CatalogView: React.FC<CatalogViewProps> = ({
  products,
  categories,
  searchQuery,
  selectedCategory,
  onSelectCategory,
  onOpenDetail,
  onAddToCart,
  serviceType,
  onChangeServiceType,
  tableNumber,
  onChangeTableNumber,
  onOpenQrModal,
  deliveryAddress = '',
  onChangeDeliveryAddress,
}) => {
  const filteredProducts = products.filter((p) => {
    if (!p.active) return false;
    if (selectedCategory && p.category_id !== selectedCategory) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6 pb-20">
      
      {/* Service Mode Selector Banner */}
      <ServiceModeBar
        serviceType={serviceType}
        onChangeServiceType={onChangeServiceType}
        tableNumber={tableNumber}
        onChangeTableNumber={onChangeTableNumber}
        onOpenQrModal={onOpenQrModal}
        deliveryAddress={deliveryAddress}
        onChangeDeliveryAddress={onChangeDeliveryAddress}
      />

      {/* Category Filter Pills */}
      <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2 pt-1">
        <button
          onClick={() => onSelectCategory(null)}
          className={`flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-2xl text-xs font-bold transition-all shadow-sm ${
            selectedCategory === null
              ? 'bg-red-600 text-white shadow-red-900/30'
              : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <Layers className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">Todos ({products.filter((p) => p.active).length})</span>
        </button>

        {categories.map((cat) => {
          const count = products.filter((p) => p.active && p.category_id === cat.id).length;
          const isSelected = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => onSelectCategory(cat.id)}
              className={`flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-2xl text-xs font-bold transition-all shadow-sm ${
                isSelected
                  ? 'bg-red-600 text-white shadow-red-900/30'
                  : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              <span className="truncate">{cat.name}</span>
              <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-extrabold shrink-0 ${isSelected ? 'bg-red-700 text-white' : 'bg-slate-100 text-slate-500'}`}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Catalog Grid Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold font-serif text-slate-900">
            {selectedCategory
              ? categories.find((c) => c.id === selectedCategory)?.name || 'Categoría'
              : 'Catálogo de Productos Gourmet'}
          </h2>
          <p className="text-xs text-slate-500">
            Mostrando {filteredProducts.length} productos disponibles en inventario local SQLite
          </p>
        </div>
      </div>

      {/* Products Grid */}
      {filteredProducts.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-3xl border border-slate-200 p-8 space-y-3">
          <div className="w-12 h-12 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mx-auto">
            <Filter className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-slate-800 text-base">No se encontraron productos</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Intenta cambiar el término de búsqueda o selecciona otra categoría de alimentos.
          </p>
          <button
            onClick={() => onSelectCategory(null)}
            className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition-colors"
          >
            Limpiar Filtros
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onOpenDetail={onOpenDetail}
              onAddToCart={onAddToCart}
            />
          ))}
        </div>
      )}
    </div>
  );
};
