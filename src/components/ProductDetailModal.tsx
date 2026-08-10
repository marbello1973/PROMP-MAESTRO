import React, { useState } from 'react';
import { X, ShoppingBag, CheckCircle2, AlertTriangle, PackageX, Flame, Snowflake } from 'lucide-react';
import { Product } from '../types';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (p: Product, qty: number, variant: string, unitPrice: number) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({ product, onClose, onAddToCart }) => {
  if (!product) return null;

  const [quantity, setQuantity] = useState(1);
  const [prepType, setPrepType] = useState<'congelado' | 'listo'>('congelado');
  const [portionSize, setPortionSize] = useState<'estandar' | 'pack50' | 'pack100'>('estandar');

  // Multiplier logic
  let sizeMultiplier = 1;
  let sizeLabel = 'Presentación Estándar';
  if (portionSize === 'pack50') {
    sizeMultiplier = 2.2;
    sizeLabel = 'Pack Fiesta (50u)';
  } else if (portionSize === 'pack100') {
    sizeMultiplier = 4.0;
    sizeLabel = 'Pack Celebración (100u)';
  }

  const calculatedUnitPrice = product.price * sizeMultiplier;
  const totalPrice = calculatedUnitPrice * quantity;

  const isOutOfStock = product.stock <= 0;

  const formattedTotal = new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(totalPrice);

  const handleAdd = () => {
    const fullVariant = `${sizeLabel} (${prepType === 'congelado' ? 'Para Congelar / Freír en casa' : 'Listo para Consumir'})`;
    onAddToCart(product, quantity, fullVariant, calculatedUnitPrice);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-200 relative animate-scaleUp my-auto max-h-[90vh] flex flex-col">
        
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-slate-900/60 hover:bg-slate-900 text-white flex items-center justify-center transition-all"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Hero image */}
        <div className="relative h-56 bg-slate-100">
          <img
            src={product.image_path}
            alt={product.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
          <div className="absolute bottom-4 left-4 right-4 text-white">
            <span className="text-[10px] font-bold uppercase tracking-wider bg-red-600 text-white px-2.5 py-0.5 rounded-full inline-block mb-1">
              SKU: {product.sku}
            </span>
            <h2 className="text-xl font-bold font-serif">{product.name}</h2>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5 max-h-[60vh] overflow-y-auto">
          <p className="text-slate-600 text-sm leading-relaxed">{product.description}</p>

          {/* Stock Badge */}
          <div className="flex items-center gap-2 p-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs">
            {isOutOfStock ? (
              <span className="text-rose-600 font-bold flex items-center gap-1.5">
                <PackageX className="w-4 h-4" /> Sin inventario disponible actualmente
              </span>
            ) : product.stock <= product.min_stock ? (
              <span className="text-amber-700 font-bold flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" /> Inventario bajo ({product.stock} unidades)
              </span>
            ) : (
              <span className="text-emerald-700 font-bold flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" /> Stock disponible localmente ({product.stock} unidades)
              </span>
            )}
          </div>

          {/* Variant Selector: Presentation */}
          <div>
            <label className="text-xs font-bold text-slate-800 uppercase tracking-wider block mb-2">
              Seleccionar Presentación
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setPortionSize('estandar')}
                className={`p-2.5 rounded-xl text-xs font-semibold border text-center transition-all ${
                  portionSize === 'estandar'
                    ? 'border-red-600 bg-red-50 text-red-900 ring-2 ring-red-600/20'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                Estándar
              </button>
              <button
                type="button"
                onClick={() => setPortionSize('pack50')}
                className={`p-2.5 rounded-xl text-xs font-semibold border text-center transition-all ${
                  portionSize === 'pack50'
                    ? 'border-red-600 bg-red-50 text-red-900 ring-2 ring-red-600/20'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                Pack 50u
              </button>
              <button
                type="button"
                onClick={() => setPortionSize('pack100')}
                className={`p-2.5 rounded-xl text-xs font-semibold border text-center transition-all ${
                  portionSize === 'pack100'
                    ? 'border-red-600 bg-red-50 text-red-900 ring-2 ring-red-600/20'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                Pack 100u
              </button>
            </div>
          </div>

          {/* Variant Selector: Preparation */}
          <div>
            <label className="text-xs font-bold text-slate-800 uppercase tracking-wider block mb-2">
              Modo de Preparación
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setPrepType('congelado')}
                className={`flex items-center justify-center gap-2 p-2.5 rounded-xl text-xs font-semibold border transition-all ${
                  prepType === 'congelado'
                    ? 'border-blue-600 bg-blue-50 text-blue-900 ring-2 ring-blue-600/20'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Snowflake className="w-4 h-4 text-blue-500" />
                <span>Congelado / Crudo</span>
              </button>
              <button
                type="button"
                onClick={() => setPrepType('listo')}
                className={`flex items-center justify-center gap-2 p-2.5 rounded-xl text-xs font-semibold border transition-all ${
                  prepType === 'listo'
                    ? 'border-amber-600 bg-amber-50 text-amber-900 ring-2 ring-amber-600/20'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Flame className="w-4 h-4 text-amber-500" />
                <span>Listo para Consumir</span>
              </button>
            </div>
          </div>

          {/* Quantity Selector */}
          <div className="flex items-center justify-between pt-2">
            <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">Cantidad</span>
            <div className="flex items-center gap-3 bg-slate-100 p-1.5 rounded-xl border border-slate-200">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="w-8 h-8 rounded-lg bg-white text-slate-900 font-bold shadow-sm flex items-center justify-center hover:bg-slate-200"
              >
                -
              </button>
              <span className="w-8 text-center font-bold text-slate-900">{quantity}</span>
              <button
                onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                disabled={quantity >= product.stock}
                className="w-8 h-8 rounded-lg bg-white text-slate-900 font-bold shadow-sm flex items-center justify-center hover:bg-slate-200 disabled:opacity-40"
              >
                +
              </button>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Total</span>
            <span className="text-xl font-black text-slate-900">{formattedTotal}</span>
          </div>

          <button
            onClick={handleAdd}
            disabled={isOutOfStock}
            className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-bold text-sm shadow-lg shadow-red-900/30 transition-all active:scale-95 disabled:opacity-50"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Agregar al Carrito</span>
          </button>
        </div>
      </div>
    </div>
  );
};
