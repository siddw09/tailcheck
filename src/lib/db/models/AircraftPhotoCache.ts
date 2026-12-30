import mongoose, { Schema, type Model } from "mongoose";
import type { IAircraftPhoto } from "./AircraftCache";

export interface IModelFallbackPhoto {
  name: string;
  icaoTypeCode: string;
  imageUrl: string;
}

export interface IAircraftPhotoCache {
  cacheKey: string;
  source: "planespotters" | "model_fallback" | "none";
  photo?: IAircraftPhoto;
  modelFallback?: IModelFallbackPhoto;
  expiresAt: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

const PhotoSubSchema = new Schema<IAircraftPhoto>(
  {
    thumbnailUrl: { type: String, required: true },
    largeUrl: { type: String, required: true },
    link: { type: String, required: true },
    photographer: { type: String, required: true },
  },
  { _id: false }
);

const ModelFallbackSubSchema = new Schema<IModelFallbackPhoto>(
  {
    name: { type: String, required: true },
    icaoTypeCode: { type: String, required: true },
    imageUrl: { type: String, required: true },
  },
  { _id: false }
);

const AircraftPhotoCacheSchema = new Schema<IAircraftPhotoCache>(
  {
    cacheKey: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    source: {
      type: String,
      required: true,
      enum: ["planespotters", "model_fallback", "none"],
    },
    photo: { type: PhotoSubSchema, required: false },
    modelFallback: { type: ModelFallbackSubSchema, required: false },
    expiresAt: {
      type: Date,
      required: true,
      index: { expires: 0 },
    },
  },
  {
    timestamps: true,
    collection: "aircraft_photo_caches",
  }
);

export const AircraftPhotoCache: Model<IAircraftPhotoCache> =
  mongoose.models.AircraftPhotoCache ||
  mongoose.model<IAircraftPhotoCache>(
    "AircraftPhotoCache",
    AircraftPhotoCacheSchema
  );
