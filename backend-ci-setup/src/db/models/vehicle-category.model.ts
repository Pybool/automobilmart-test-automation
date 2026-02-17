import { Schema, model, Document } from 'mongoose';

export interface VehicleCategoryDoc extends Document {
  name: string;
  slug: string;
  isActive: boolean;
}

const VehicleCategorySchema = new Schema<VehicleCategoryDoc>(
  {
    name: { type: String, required: true, unique: true },
    slug: { type: String, required: true, unique: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const VehicleCategory = model<VehicleCategoryDoc>(
  'VehicleCategory',
  VehicleCategorySchema
);
