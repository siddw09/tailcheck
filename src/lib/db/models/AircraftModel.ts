import mongoose, { Schema, type Model } from "mongoose";

export type AircraftCategory =
  | "commercial"
  | "fighter"
  | "military_support"
  | "helicopter";

export type AircraftBodyType =
  | "narrow_body"
  | "wide_body"
  | "regional"
  | "supersonic_fighter"
  | "transport"
  | "rotorcraft";

export interface IAircraftSpecs {
  maxSpeedKts: number;
  cruiseSpeedKts: number;
  rangeNm: number;
  serviceCeilingFt: number;
  lengthM: number;
  wingspanOrRotorM: number;
  mtowKg: number;
  capacityOrCrew: number;
  engines: string;
  firstFlightYear: number;
}

export interface IAircraftModel {
  slug: string;
  name: string;
  manufacturer: string;
  icaoTypeCode: string;
  category: AircraftCategory;
  bodyType: AircraftBodyType;
  airlines: string[];
  airForces: string[];
  specs: IAircraftSpecs;
  imageUrl?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const AircraftSpecsSchema = new Schema<IAircraftSpecs>(
  {
    maxSpeedKts: { type: Number, required: true },
    cruiseSpeedKts: { type: Number, required: true },
    rangeNm: { type: Number, required: true },
    serviceCeilingFt: { type: Number, required: true },
    lengthM: { type: Number, required: true },
    wingspanOrRotorM: { type: Number, required: true },
    mtowKg: { type: Number, required: true },
    capacityOrCrew: { type: Number, required: true },
    engines: { type: String, required: true, trim: true },
    firstFlightYear: { type: Number, required: true },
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
      enum: ["commercial", "fighter", "military_support", "helicopter"],
    },
    bodyType: {
      type: String,
      required: true,
      enum: [
        "narrow_body",
        "wide_body",
        "regional",
        "supersonic_fighter",
        "transport",
        "rotorcraft",
      ],
    },
    airlines: { type: [String], default: [] },
    airForces: { type: [String], default: [] },
    specs: { type: AircraftSpecsSchema, required: true },
    imageUrl: { type: String, trim: true },
  },
  {
    timestamps: true,
    collection: "aircraft_models",
  }
);

AircraftModelSchema.index({ category: 1, bodyType: 1 });
AircraftModelSchema.index({ airlines: 1 });
AircraftModelSchema.index({ airForces: 1 });
AircraftModelSchema.index({ name: "text", manufacturer: "text", icaoTypeCode: "text" });

export const AircraftModel: Model<IAircraftModel> =
  mongoose.models.AircraftModel ||
  mongoose.model<IAircraftModel>("AircraftModel", AircraftModelSchema);
