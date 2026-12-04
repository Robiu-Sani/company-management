import mongoose, { Model, Schema, Types } from 'mongoose';

export type LeadStatus =
  'new' | 'contacted' | 'qualified' | 'customer' | 'archived';
export type LeadMessage = {
  channel: 'email' | 'whatsapp';
  subject: string;
  message: string;
  sentAt: Date;
  providerId?: string;
};
export interface ILead {
  _id?: Types.ObjectId;
  name: string;
  email?: string;
  phone?: string;
  company?: string;
  source?: string;
  status: LeadStatus;
  notes?: string;
  tags: string[];
  marketingConsent: boolean;
  messages: LeadMessage[];
  createdAt?: Date;
  updatedAt?: Date;
}

const LeadSchema = new Schema<ILead>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 120,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      maxlength: 254,
      default: '',
    },
    phone: { type: String, trim: true, maxlength: 30, default: '' },
    company: { type: String, trim: true, maxlength: 150, default: '' },
    source: { type: String, trim: true, maxlength: 150, default: '' },
    status: {
      type: String,
      enum: ['new', 'contacted', 'qualified', 'customer', 'archived'],
      default: 'new',
      index: true,
    },
    notes: { type: String, trim: true, maxlength: 5000, default: '' },
    tags: { type: [String], default: [] },
    marketingConsent: { type: Boolean, default: false, index: true },
    messages: [
      {
        channel: { type: String, enum: ['email', 'whatsapp'], required: true },
        subject: { type: String, default: '' },
        message: { type: String, required: true, maxlength: 5000 },
        sentAt: { type: Date, default: Date.now },
        providerId: String,
      },
    ],
  },
  { timestamps: true, versionKey: false },
);
LeadSchema.index({ email: 1 });
LeadSchema.index({ phone: 1 });
LeadSchema.index({
  name: 'text',
  email: 'text',
  phone: 'text',
  company: 'text',
});

const Lead: Model<ILead> =
  mongoose.models.Lead || mongoose.model<ILead>('Lead', LeadSchema);
export default Lead;
