import mongoose, { Schema, type Model } from "mongoose";

export interface IAirlineAsset {
  operatorCode: string;
  name: string;
  tailLogoUrl?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const AirlineAssetSchema = new Schema<IAirlineAsset>(
  {
    operatorCode: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    name: { type: String, required: true, trim: true },
    tailLogoUrl: { type: String, trim: true },
  },
  {
    timestamps: true,
    collection: "airline_assets",
  }
);

export const AirlineAsset: Model<IAirlineAsset> =
  mongoose.models.AirlineAsset ||
  mongoose.model<IAirlineAsset>("AirlineAsset", AirlineAssetSchema);
