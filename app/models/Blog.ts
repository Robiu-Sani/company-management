import mongoose, { Model, Schema } from 'mongoose';
import { IBlog } from '@/app/interfaces/blog.interface';

const BlogSchema = new Schema<IBlog>(
  {
    title: {
      type: String,
      required: [true, 'Blog title is required'],
      trim: true,
      maxlength: 200,
    },

    slug: {
      type: String,
      required: [true, 'Blog slug is required'],
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 220,
    },

    excerpt: {
      type: String,
      required: [true, 'Blog excerpt is required'],
      trim: true,
      maxlength: 500,
    },

    content: {
      type: String,
      required: [true, 'Blog content is required'],
    },

    featuredImage: {
      type: String,
      required: [true, 'Featured image is required'],
    },

    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
    },

    tags: {
      type: [String],
      default: [],
    },

    author: {
      type: String,
      required: [true, 'Author is required'],
      trim: true,
    },

    authorImage: {
      type: String,
      default: '',
    },

    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      index: true,
    },

    status: {
      type: String,
      enum: ['draft', 'published', 'archived'],
      default: 'draft',
    },

    isFeatured: {
      type: Boolean,
      default: false,
    },

    seo: {
      metaTitle: {
        type: String,
        default: '',
        trim: true,
      },

      metaDescription: {
        type: String,
        default: '',
        trim: true,
      },

      keywords: {
        type: [String],
        default: [],
      },
    },

    views: {
      type: Number,
      default: 0,
      min: 0,
    },

    publishedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

BlogSchema.index({
  title: 'text',
  excerpt: 'text',
  content: 'text',
  tags: 'text',
});

BlogSchema.index({ status: 1, publishedAt: -1 });
BlogSchema.index({ category: 1 });
BlogSchema.index({ isFeatured: 1 });

const Blog: Model<IBlog> =
  mongoose.models.Blog || mongoose.model<IBlog>('Blog', BlogSchema);

export default Blog;
