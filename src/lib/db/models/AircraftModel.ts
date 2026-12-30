import mongoose, { Schema, type Model } from "mongoose";

export type AircraftCategory =
  | "commercial_narrow"
  | "commercial_wide"
  | "commercial_regional"
  | "cargo"
  | "fighter"
  | "private_jet"
  | "training"
  | "helicopter";

export type AircraftStatus = "active" | "developmental" | "phasing_out";

export interface IAircraftSpecs {
  maxSpeedKts?: number;
  cruiseSpeedKts?: number;
  rangeNm?: number;
  serviceCeilingFt?: number;
  lengthM?: number;
  wingspanOrRotorM?: number;
  mtowKg?: number;
  capacityOrCrew?: number;
  engines?: string;
  firstFlightYear?: number;
}

export interface IAircraftModel {
  slug: string;
  name: string;
  family?: string;
  manufacturer: string;
  icaoTypeCode: string;
  category: AircraftCategory;
  bodyType: string;
  status: AircraftStatus;
  role?: string;
  generation?: string;
  seatRange?: string;
  engines?: string;
  notes?: string;
  airlines: string[];
  airForces: string[];
  specs: IAircraftSpecs;
  imageUrl?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const AircraftSpecsSchema = new Schema<IAircraftSpecs>(
  {
    maxSpeedKts: { type: Number },
    cruiseSpeedKts: { type: Number },
    rangeNm: { type: Number },
    serviceCeilingFt: { type: Number },
    lengthM: { type: Number },
    wingspanOrRotorM: { type: Number },
    mtowKg: { type: Number },
    capacityOrCrew: { type: Number },
    engines: { type: String, trim: true },
    firstFlightYear: { type: Number },
  },
  { _id: false }
);

const AircraftModelSchema = new Schema<IAircraftModel>(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    name: { type: String, required: true, trim: true },
    family: { type: String, trim: true },
    manufacturer: { type: String, required: true, trim: true },
    icaoTypeCode: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      enum: [
        "commercial_narrow",
        "commercial_wide",
        "commercial_regional",
        "cargo",
        "fighter",
        "private_jet",
        "training",
        "helicopter",
      ],
    },
    bodyType: { type: String, required: true, trim: true },
    status: {
      type: String,
      required: true,
      enum: ["active", "developmental", "phasing_out"],
      default: "active",
    },
    role: { type: String, trim: true },
    generation: { type: String, trim: true },
    seatRange: { type: String, trim: true },
    engines: { type: String, trim: true },
    notes: { type: String, trim: true },
    airlines: { type: [String], default: [] },
    airForces: { type: [String], default: [] },
    specs: { type: AircraftSpecsSchema, default: {} },
    imageUrl: { type: String, trim: true },
  },
  {
    timestamps: true,
    collection: "aircraft_models",
  }
);

AircraftModelSchema.index({ category: 1, status: 1 });
AircraftModelSchema.index({ airlines: 1 });
AircraftModelSchema.index({ airForces: 1 });
AircraftModelSchema.index({
  name: "text",
  manufacturer: "text",
  icaoTypeCode: "text",
  family: "text",
});

export const AircraftModel: Model<IAircraftModel> =
  mongoose.models.AircraftModel ||
  mongoose.model<IAircraftModel>("AircraftModel", AircraftModelSchema);
