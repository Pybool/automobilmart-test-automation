import { Schema, model, Types, Document } from "mongoose";

export interface VehicleEmbeddingDoc extends Document {
  vehicleId: Types.ObjectId;
  content: string;
  embedding: number[];
  createdAt: Date;
}

const VehicleEmbeddingSchema = new Schema<VehicleEmbeddingDoc>({
  vehicleId: {
    type: Schema.Types.ObjectId,
    ref: "VehicleListing",
    required: true,
    index: true,
    unique: true,
  },
  content: { type: String, required: true },
  embedding: { type: [Number], required: true },
  createdAt: { type: Date, default: Date.now },
});

// Atlas Vector Search OR fallback cosine
VehicleEmbeddingSchema.index({ embedding: "2dsphere" });

export const VehicleEmbedding = model<VehicleEmbeddingDoc>(
  "VehicleEmbedding",
  VehicleEmbeddingSchema
);
