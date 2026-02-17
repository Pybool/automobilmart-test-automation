import { Schema, model, Document, Types } from 'mongoose';

export interface VehicleModelDoc extends Document {
  name: string;
  slug: string;
  brand: Types.ObjectId;
  category: Types.ObjectId;
  isActive: boolean;
}

const VehicleModelSchema = new Schema<VehicleModelDoc>(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    brand: { type: Schema.Types.ObjectId, ref: 'VehicleBrand', required: true },
    category: { type: Schema.Types.ObjectId, ref: 'VehicleCategory', required: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const VehicleModel = model<VehicleModelDoc>(
  'VehicleModel',
  VehicleModelSchema
);
