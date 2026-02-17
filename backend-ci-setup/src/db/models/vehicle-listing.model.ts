import { Schema, model, Document, Types, Model, FilterQuery } from "mongoose";

interface VehicleFilterInput {
  fuelType?: string;
  transmission?: string;
  engine?: string;
  drivetrain?: string;
  bodyType?: string;
  minHorsepower?: number;
  maxHorsepower?: number;
  seatingCapacity?: number;
  minPrice?: number;
  maxPrice?: number;
  year?: number;
}

export function buildVehicleFilter(
  input: VehicleFilterInput
): FilterQuery<VehicleListingDoc> {
  const filter: FilterQuery<VehicleListingDoc> = {
    isActive: true,
    // isApproved: true,
  };

  if (input.fuelType) filter["specs.fuelType"] = input.fuelType;
  if (input.drivetrain) filter["specs.drivetrain"] = input.drivetrain;
  if (input.transmission) filter["specs.transmission"] = input.transmission;
  if (input.bodyType) filter["specs.bodyType"] = input.bodyType;
  if (input.seatingCapacity)
    filter["specs.seatingCapacity"] = input.seatingCapacity;

  if (input.minHorsepower || input.maxHorsepower) {
    filter["specs.horsepower"] = {};
    if (input.minHorsepower)
      filter["specs.horsepower"].$gte = input.minHorsepower;
    if (input.maxHorsepower)
      filter["specs.horsepower"].$lte = input.maxHorsepower;
  }

  if (input.minPrice || input.maxPrice) {
    filter.price = {};
    if (input.minPrice) filter.price.$gte = input.minPrice;
    if (input.maxPrice) filter.price.$lte = input.maxPrice;
  }

  if (input.year) filter.year = input.year;

  return filter;
}

export interface VehicleHistory {
  date: Date;
  event: string;
}

export interface VehicleDocument {
  name: string;
  type: "pdf" | "image" | "report" | "other";
  url: string;
  mimeType: string;
  size: number;
  fileId: string;
}

export interface VehicleGalleryItem {
  url: string;
  annotation?: string;
  type: "image" | "video";
  mimeType?: string;
  size?: number;
}

export interface InstallmentOptions {
  allowablePeriods: number[];
  downPaymentPercent: number;
}

/* ✅ CORE VEHICLE SPECS */
export interface VehicleSpecs {
  bodyType?: string;
  drivetrain?: string;
  fuelType?: string;
  transmission?: string;
  engine?: string;
  engineDisplacement?: string;
  cylinders?: number;
  horsepower?: number;
  torque?: number;
  topSpeed?: number;
  acceleration0To100?: number;
  fuelConsumption?: string;
  seatingCapacity?: number;
  doors?: number;
  weight?: number;
  length?: number;
  width?: number;
  height?: number;
  wheelbase?: number;
  groundClearance?: number;
  bootCapacity?: number;
}

/* ✅ FLEXIBLE EXTRA SPECS */
export interface AdditionalSpec {
  key: string;
  value: string;
  unit?: string;
}

export interface VehicleListingDoc extends Document {
  title: string;
  slug: string;
  vin?: string;

  category: Types.ObjectId;
  brand: Types.ObjectId;
  vehicleModel: Types.ObjectId;

  make: string;
  modelName: string;

  year: number;
  price: number; //IN KOBO
  mileage?: number;

  transmission?: string;
  engine?: string;
  color?: string;

  sellerPhone?: string;
  location?: string;

  description?: string;

  features: string[];
  commonIssues: string[];
  specificIssues: string[];

  history: VehicleHistory[];
  documents: VehicleDocument[];

  imageUrl: string;
  mediaGallery: VehicleGalleryItem[];

  specs?: VehicleSpecs;
  additionalSpecs?: AdditionalSpec[];

  onError?: string;
  onHomePageCarousel: boolean;
  isNewArrival: boolean;
  isAHotDeal: boolean;

  availableUnits: number;
  isAvailable: boolean;

  installmentOptions?: InstallmentOptions;

  isApproved: boolean;
  isActive: boolean;

  /** ✅ FLEXIBLE EXTRA DATA */
  metaData?: Record<string, any>;
}

const VehicleListingSchema = new Schema<VehicleListingDoc>(
  {
    slug: { type: String, required: true, unique: true },

    vin: { type: String, index: true, unique: true, sparse: true },

    category: {
      type: Schema.Types.ObjectId,
      ref: "VehicleCategory",
      required: true,
      index: true,
    },

    brand: {
      type: Schema.Types.ObjectId,
      ref: "VehicleBrand",
      required: true,
      index: true,
    },

    make: { type: String, required: true, index: true },
    modelName: { type: String, required: true, index: true },

    year: { type: Number, required: true, index: true },
    price: { type: Number, required: true, index: true },
    mileage: { type: Number },

    transmission: { type: String },
    engine: { type: String },
    color: { type: String },

    sellerPhone: { type: String },
    location: { type: String, index: true },

    description: { type: String },

    features: [{ type: String }],
    commonIssues: [{ type: String }],
    specificIssues: [{ type: String }],

    history: [
      {
        date: { type: Date },
        event: { type: String },
      },
    ],

    documents: [
      {
        name: { type: String },
        type: { type: String },
        url: { type: String },
        mimeType: { type: String },
        size: { type: Number },
        fileId: { type: String },
      },
    ],

    imageUrl: { type: String },

    mediaGallery: [
      {
        url: { type: String },
        annotation: { type: String },
      },
    ],

    /* ✅ STRUCTURED SPECS */
    specs: {
      bodyType: { type: String, index: true },
      drivetrain: { type: String, index: true },
      fuelType: { type: String, index: true },
      transmission: { type: String, index: true },
      engine: String,
      engineDisplacement: String,
      cylinders: Number,
      horsepower: Number,
      torque: Number,
      topSpeed: Number,
      acceleration0To100: Number,
      fuelConsumption: String,
      seatingCapacity: Number,
      doors: Number,
      weight: Number,
      length: Number,
      width: Number,
      height: Number,
      wheelbase: Number,
      groundClearance: Number,
      bootCapacity: Number,
    },

    /* ✅ FLEXIBLE EXTRA SPECS */
    additionalSpecs: [
      {
        key: { type: String, required: true },
        value: { type: String, required: true },
        unit: String,
      },
    ],

    onError: { type: String },

    onHomePageCarousel: { type: Boolean, default: false },
    isNewArrival: { type: Boolean, default: false },
    isAHotDeal: { type: Boolean, default: false },

    availableUnits: { type: Number, default: 1 },
    isAvailable: { type: Boolean, default: true },

    installmentOptions: {
      allowablePeriods: [{ type: Number }],
      downPaymentPercent: { type: Number },
    },

    isApproved: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },

    /** ✅ MIXED FLEXIBLE STORAGE */
    metaData: {
      type: Schema.Types.Mixed,
      default: {},
    },
  },
  { timestamps: true }
);


export const VehicleListing = model<VehicleListingDoc>(
  "VehicleListing",
  VehicleListingSchema
);
