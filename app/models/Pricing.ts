import mongoose, { Schema, Model, models } from 'mongoose';

export type PricingType =
  'monthly' | 'yearly' | 'perperson' | 'userbase' | 'custom' | 'builded';

export interface IPricingTier {
  minUsers: number;
  maxUsers: number | null;
  price: number;
  label?: string;
}

export interface IPricing {
  name: string;
  slug: string;
  subtitle: string;
  description: string;
  pricingType: PricingType;

  price: number;
  currency: string;
  yearlyDiscount: number;

  minUsers: number;
  maxUsers: number | null;
  tiers: IPricingTier[];

  features: string[];

  customQuote: boolean;
  buttonText: string;
  buttonLink: string;

  highlighted: boolean;
  popular: boolean;
  status: 'draft' | 'published';
  order: number;

  createdAt?: Date;
  updatedAt?: Date;
}

const PricingTierSchema = new Schema<IPricingTier>(
  {
    minUsers: { type: Number, required: true, min: 1 },
    maxUsers: { type: Number, default: null, min: 1 },
    price: { type: Number, required: true, min: 0 },
    label: { type: String, trim: true, default: '' },
  },
  { _id: false },
);

const PricingSchema = new Schema<IPricing>(
  {
    name: {
      type: String,
      required: [true, 'Pricing name is required'],
      trim: true,
      maxlength: 100,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    subtitle: {
      type: String,
      trim: true,
      default: '',
      maxlength: 200,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    pricingType: {
      type: String,
      enum: ['monthly', 'yearly', 'perperson', 'userbase', 'custom', 'builded'],
      required: true,
    },
    price: {
      type: Number,
      default: 0,
      min: 0,
    },
    currency: {
      type: String,
      default: 'BDT',
      uppercase: true,
      trim: true,
    },
    yearlyDiscount: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    minUsers: {
      type: Number,
      default: 1,
      min: 1,
    },
    maxUsers: {
      type: Number,
      default: null,
      min: 1,
    },
    tiers: {
      type: [PricingTierSchema],
      default: [],
    },
    features: {
      type: [String],
      default: [],
    },
    customQuote: {
      type: Boolean,
      default: false,
    },
    buttonText: {
      type: String,
      default: 'Get Started',
      trim: true,
    },
    buttonLink: {
      type: String,
      default: '/contact',
      trim: true,
    },
    highlighted: {
      type: Boolean,
      default: false,
    },
    popular: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: ['draft', 'published'],
      default: 'draft',
    },
    order: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  },
);

const Pricing: Model<IPricing> =
  (models.Pricing as Model<IPricing>) ||
  mongoose.model<IPricing>('Pricing', PricingSchema);

export default Pricing;
