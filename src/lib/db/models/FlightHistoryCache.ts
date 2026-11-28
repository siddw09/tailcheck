import mongoose, { Schema, type Model } from "mongoose";

export interface IFlightHistoryLeg {
  callsign: string;
  originIcao: string;
  originIata?: string;
  originName?: string;
  destinationIcao: string;
  destinationIata?: string;
  destinationName?: string;
  departureUtc: string;
  arrivalUtc?: string;
  durationMinutes?: number;
}

export interface IFlightHistoryCache {
  icaoHex: string;
  flights: IFlightHistoryLeg[];
  expiresAt: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

const FlightHistoryLegSchema = new Schema<IFlightHistoryLeg>(
  {
    callsign: { type: String, required: true, uppercase: true, trim: true },
    originIcao: { type: String, required: true, uppercase: true, trim: true },
    originIata: { type: String, uppercase: true, trim: true },
    originName: { type: String, trim: true },
    destinationIcao: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
    },
    destinationIata: { type: String, uppercase: true, trim: true },
    destinationName: { type: String, trim: true },
    departureUtc: { type: String, required: true },
    arrivalUtc: { type: String },
    durationMinutes: { type: Number },
  },
  { _id: false }
);

const FlightHistoryCacheSchema = new Schema<IFlightHistoryCache>(
  {
    icaoHex: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      index: true,
      match: /^[0-9A-F]{6}$/,
    },
    flights: {
      type: [FlightHistoryLegSchema],
      required: true,
      default: [],
    },
    expiresAt: {
      type: Date,
      required: true,
      index: { expires: 0 },
    },
  },
  {
    timestamps: true,
    collection: "flight_history_caches",
  }
);

export const FlightHistoryCache: Model<IFlightHistoryCache> =
  mongoose.models.FlightHistoryCache ||
  mongoose.model<IFlightHistoryCache>(
    "FlightHistoryCache",
    FlightHistoryCacheSchema
  );
