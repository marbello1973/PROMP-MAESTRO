import React from 'react';
import { Plus, AlertTriangle, CheckCircle2, PackageX } from 'lucide-react';
import { Product } from '../types';

interface ProductCardProps {
  product: Product;
  onOpenDetail: (p: Product) => void;
  onAddToCart: (p: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onOpenDetail, onAddToCart }) => {
  const isOutOfStock = product.stock <= 0;
  const isLowStock = product.stock > 0 && product.stock <= product.min_stock;

  const formattedPrice = new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(product.price);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between group">
      <div>
        {/* Image Container */}
        <div
          className="relative h-48 w-full overflow-hidden bg-slate-100 cursor-pointer"
          onClick={() => onOpenDetail(product)}
        >
          <img
            src={product.image_path}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            onError={(e) => {
              (e.target as HTMLImageElement).src =
                'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=600&auto=format&fit=crop&q=80';
            }}
          />

          {/* Stock status badge */}
          <div className="absolute top-3 left-3">
            {isOutOfStock ? (
              <span className="flex items-center gap-1 bg-rose-600/90 backdrop-blur-md text-white text-[11px] font-bold px-2.5 py-1 rounded-full shadow-md">
                <PackageX className="w-3 h-3" /> Agotado
              </span>
            ) : isLowStock ? (
              <span className="flex items-center gap-1 bg-amber-500/90 backdrop-blur-md text-slate-950 text-[11px] font-bold px-2.5 py-1 rounded-full shadow-md">
                <AlertTriangle className="w-3 h-3" /> Últimas {product.stock} u.
              </span>
            ) : (
              <span className="flex items-center gap-1 bg-emerald-600/90 backdrop-blur-md text-white text-[11px] font-bold px-2.5 py-1 rounded-full shadow-md">
                <CheckCircle2 className="w-3 h-3" /> Stock: {product.stock}
              </span>
            )}
          </div>

          <div className="absolute top-3 right-3 bg-slate-900/80 backdrop-blur-md text-slate-200 text-[10px] font-mono font-semibold px-2 py-0.5 rounded-lg border border-slate-700">
            {product.sku}
          </div>
        </div>

        {/* Content */}
        <div className="p-4 cursor-pointer" onClick={() => onOpenDetail(product)}>
          <h3 className="font-bold text-slate-900 text-base group-hover:text-red-700 transition-colors line-clamp-1">
            {product.name}
          </h3>
          <p className="text-slate-500 text-xs mt-1.5 line-clamp-2 leading-relaxed">
            {product.description}
          </p>
        </div>
      </div>

      {/* Footer / Price & Add Button */}
      <div className="p-4 pt-0 flex items-center justify-between mt-2 border-t border-slate-100">
        <div>
          <span className="text-[10px] font-semibold uppercase text-slate-400 block tracking-wider">Precio</span>
          <span className="text-lg font-black text-slate-900">{formattedPrice}</span>
        </div>

        <button
          onClick={() => onAddToCart(product)}
          disabled={isOutOfStock}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-bold text-xs transition-all active:scale-95 shadow-md ${
            isOutOfStock
              ? 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'
              : 'bg-red-600 hover:bg-red-700 text-white shadow-red-900/20'
          }`}
        >
          <Plus className="w-4 h-4" />
          <span>Agregar</span>
        </button>
      </div>
    </div>
  );
};
