import mongoose, { Schema, Model, models } from 'mongoose';

export interface IProject {
  name: string;
  slug: string;
  images: string[];
  shortTitle: string;
  title: string;
  description: string;
  techs: string[];
  link?: string;
  githubLink?: string;
  category?: string;
  client?: string;
  featured: boolean;
  status: 'draft' | 'published';
  order: number;
  createdAt?: Date;
  updatedAt?: Date;
}

const ProjectSchema = new Schema<IProject>(
  {
    name: {
      type: String,
      required: [true, 'Project name is required'],
      trim: true,
      maxlength: 150,
    },
    slug: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      unique: true,
    },
    images: {
      type: [String],
      default: [],
    },
    shortTitle: {
      type: String,
      required: [true, 'Short title is required'],
      trim: true,
      maxlength: 200,
    },
    title: {
      type: String,
      required: [true, 'Project title is required'],
      trim: true,
      maxlength: 250,
    },
    description: {
      type: String,
      required: [true, 'Project description is required'],
      trim: true,
    },
    techs: {
      type: [String],
      default: [],
    },
    link: {
      type: String,
      trim: true,
      default: '',
    },
    githubLink: {
      type: String,
      trim: true,
      default: '',
    },
    category: {
      type: String,
      trim: true,
      default: 'Web Development',
    },
    client: {
      type: String,
      trim: true,
      default: '',
    },
    featured: {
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

const Project: Model<IProject> =
  (models.Project as Model<IProject>) ||
  mongoose.model<IProject>('Project', ProjectSchema);

export default Project;
