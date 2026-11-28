import mongoose, { Schema, type Model } from "mongoose";

export interface IIcaoAllocationPrefix {
  startInt: number;
  endInt: number;
  startHex: string;
  endHex: string;
  country: string;
  countryCode: string;
  isMilitary: boolean;
  notes?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const IcaoAllocationPrefixSchema = new Schema<IIcaoAllocationPrefix>(
  {
    startInt: {
      type: Number,
      required: true,
      index: true,
    },
    endInt: {
      type: Number,
      required: true,
      index: true,
    },
    startHex: {
      type: String,
      required: true,
      uppercase: true,
      match: /^[0-9A-F]{6}$/,
    },
    endHex: {
      type: String,
      required: true,
      uppercase: true,
      match: /^[0-9A-F]{6}$/,
    },
    country: {
      type: String,
      required: true,
    },
    countryCode: {
      type: String,
      required: true,
      uppercase: true,
    },
    isMilitary: {
      type: Boolean,
      required: true,
      default: false,
    },
    notes: {
      type: String,
    },
  },
  {
    timestamps: true,
    collection: "icao_allocation_prefixes",
  }
);

IcaoAllocationPrefixSchema.index({ startInt: 1, endInt: 1 }, { unique: true });

export const IcaoAllocationPrefix: Model<IIcaoAllocationPrefix> =
  mongoose.models.IcaoAllocationPrefix ||
  mongoose.model<IIcaoAllocationPrefix>(
    "IcaoAllocationPrefix",
    IcaoAllocationPrefixSchema
  );
