import mongoose, { Schema, type Model } from "mongoose";

export interface IAirport {
  icao: string;
  iata?: string;
  name: string;
  city?: string;
  country: string;
  lat: number;
  lon: number;
  timezone?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const AirportSchema = new Schema<IAirport>(
  {
    icao: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    iata: {
      type: String,
      uppercase: true,
      trim: true,
      sparse: true,
      index: true,
    },
    name: { type: String, required: true, trim: true },
    city: { type: String, trim: true },
    country: { type: String, required: true, trim: true },
    lat: { type: Number, required: true },
    lon: { type: Number, required: true },
    timezone: { type: String, trim: true },
  },
  {
    timestamps: true,
    collection: "airports",
  }
);

export const Airport: Model<IAirport> =
  mongoose.models.Airport || mongoose.model<IAirport>("Airport", AirportSchema);
