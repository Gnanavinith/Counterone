import mongoose from 'mongoose';
import { COMMON_SCHEMA_OPTIONS } from '../../config/db.js';

const purchaseItemSchema = new mongoose.Schema(
  {
    businessId: { type: mongoose.Schema.Types.ObjectId, ref: 'Business', required: true },
    purchaseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Purchase',
      required: true,
      index: true,
    },
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    variantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Variant', required: true },
    qty: { type: Number, required: true, min: 1 },
    costPricePaise: { type: Number, required: true, min: 0 },
    gstRatePercent: { type: Number, default: 5 },
    lineTotalPaise: { type: Number, required: true, min: 0 },
  },
  COMMON_SCHEMA_OPTIONS
);

export const PurchaseItem = mongoose.model('PurchaseItem', purchaseItemSchema);
