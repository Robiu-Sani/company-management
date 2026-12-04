import mongoose, { Schema, Model, models } from 'mongoose';

export interface ITestimonial {
  name: string;
  slug: string;
  role: string;
  company: string;
  avatar: string;
  content: string;
  rating: number;
  project: string;
  projectLink: string;
  companyWebsite: string;
  location: string;
  featured: boolean;
  verified: boolean;
  status: 'draft' | 'published';
  order: number;
  createdAt?: Date;
  updatedAt?: Date;
}

const TestimonialSchema = new Schema<ITestimonial>(
  {
    name: {
      type: String,
      required: [true, 'Client name is required'],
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
    role: {
      type: String,
      trim: true,
      default: '',
    },
    company: {
      type: String,
      trim: true,
      default: '',
    },
    avatar: {
      type: String,
      trim: true,
      default: '',
    },
    content: {
      type: String,
      required: [true, 'Testimonial content is required'],
      trim: true,
      maxlength: 3000,
    },
    rating: {
      type: Number,
      default: 5,
      min: 1,
      max: 5,
    },
    project: {
      type: String,
      trim: true,
      default: '',
    },
    projectLink: {
      type: String,
      trim: true,
      default: '',
    },
    companyWebsite: {
      type: String,
      trim: true,
      default: '',
    },
    location: {
      type: String,
      trim: true,
      default: '',
    },
    featured: {
      type: Boolean,
      default: false,
    },
    verified: {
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

const Testimonial: Model<ITestimonial> =
  (models.Testimonial as Model<ITestimonial>) ||
  mongoose.model<ITestimonial>('Testimonial', TestimonialSchema);

export default Testimonial;
