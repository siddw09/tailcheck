import mongoose, { Schema, type Model } from "mongoose";

export interface IAircraftPhoto {
  thumbnailUrl: string;
  largeUrl: string;
  link: string;
  photographer: string;
}

export interface IAircraftCache {
  lookupKey: string;
  icaoHex?: string;
  registration?: string;
  status: "found" | "partial_hex_match" | "not_found";
  operator?: string;
  operatorCode?: string;
  country?: string;
  countryCode?: string;
  isMilitary: boolean;
  manufacturer?: string;
  model?: string;
  icaoTypeCode?: string;
  photo?: IAircraftPhoto;
  source: "hexdb+planespotters" | "icao_prefix_fallback" | "none";
  expiresAt: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

const AircraftPhotoSchema = new Schema<IAircraftPhoto>(
  {
    thumbnailUrl: { type: String, required: true },
    largeUrl: { type: String, required: true },
    link: { type: String, required: true },
    photographer: { type: String, required: true },
  },
  { _id: false }
);

const AircraftCacheSchema = new Schema<IAircraftCache>(
  {
    lookupKey: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    icaoHex: {
      type: String,
      uppercase: true,
      sparse: true,
      index: true,
      match: /^[0-9A-F]{6}$/,
    },
    registration: {
      type: String,
      uppercase: true,
      sparse: true,
      index: true,
    },
    status: {
      type: String,
      required: true,
      enum: ["found", "partial_hex_match", "not_found"],
    },
    operator: { type: String },
    operatorCode: { type: String, uppercase: true },
    country: { type: String },
    countryCode: { type: String, uppercase: true },
    isMilitary: {
      type: Boolean,
      required: true,
      default: false,
    },
    manufacturer: { type: String },
    model: { type: String },
    icaoTypeCode: { type: String, uppercase: true },
    photo: { type: AircraftPhotoSchema },
    source: {
      type: String,
      required: true,
      enum: ["hexdb+planespotters", "icao_prefix_fallback", "none"],
    },
    expiresAt: {
      type: Date,
      required: true,
      index: { expires: 0 },
    },
  },
  {
    timestamps: true,
    collection: "aircraft_caches",
  }
);

export const AircraftCache: Model<IAircraftCache> =
  mongoose.models.AircraftCache ||
  mongoose.model<IAircraftCache>("AircraftCache", AircraftCacheSchema);
