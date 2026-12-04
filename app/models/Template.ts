import mongoose, { Document, Model, Schema, Types } from 'mongoose';
import { ITemplate } from '@/app/interfaces/template.interface';

export interface ITemplateDocument extends ITemplate, Document {
  _id: Types.ObjectId;
}

const TemplateSchema = new Schema<ITemplateDocument>(
  {
    projectName: {
      type: String,
      required: [true, 'Project name is required.'],
      trim: true,
      minlength: 2,
      maxlength: 150,
    },

    image: {
      url: {
        type: String,
        required: [true, 'Template image is required.'],
        trim: true,
      },

      publicId: {
        type: String,
        required: [true, 'Cloudinary public ID is required.'],
        trim: true,
      },
    },

    description: {
      type: String,
      required: [true, 'Description is required.'],
      trim: true,
    },

    category: {
      type: String,
      default: 'General',
      trim: true,
      maxlength: 100,
      index: true,
    },

    tags: {
      type: [String],
      default: [],
    },

    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },

    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

// Text search index
TemplateSchema.index({
  projectName: 'text',
  description: 'text',
});

// Category and active status filtering
TemplateSchema.index({
  category: 1,
  isActive: 1,
});

// Prevent model recompilation
const Template: Model<ITemplateDocument> =
  mongoose.models.Template ||
  mongoose.model<ITemplateDocument>('Template', TemplateSchema);

export default Template;
