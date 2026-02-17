import { Schema, model, Document, Types } from 'mongoose';

export interface VehicleBrandDoc extends Document {
  name: string;
  slug: string;
  category: Types.ObjectId;
  logoUrl?: string;
  isActive: boolean;
}

const VehicleBrandSchema = new Schema<VehicleBrandDoc>(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    logoUrl: { type: String },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const VehicleBrand = model<VehicleBrandDoc>(
  'VehicleBrand',
  VehicleBrandSchema
);
