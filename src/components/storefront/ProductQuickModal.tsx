import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { Product } from '../../types';
import { ProductDetailContent } from './ProductDetailContent';

interface ProductQuickModalProps {
  product: Product | null;
  onClose: () => void;
}

export const ProductQuickModal: React.FC<ProductQuickModalProps> = ({ product, onClose }) => {
  return (
    <AnimatePresence>
      {product && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#241A12]/55 backdrop-blur-xs"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 12 }}
            className="relative z-10 max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-3xl border border-[#C98A1A]/30 bg-[#FCF9F2] p-5 sm:p-8 shadow-2xl"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="sticky top-0 float-end z-20 rounded-full border border-[#241A12]/12 bg-[#FCF9F2] p-2 text-[#241A12] shadow-sm hover:bg-[#F4ECDD] cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
            <ProductDetailContent product={product} onAdded={onClose} />
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
