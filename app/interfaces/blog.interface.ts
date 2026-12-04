import { Types } from 'mongoose';

export type BlogStatus = 'draft' | 'published' | 'archived';

export interface IBlog {
  _id?: Types.ObjectId;

  title: string;
  slug: string;
  excerpt: string;
  content: string;

  featuredImage: string;
  category: string;
  tags: string[];

  author: string;
  authorImage?: string;
  createdBy?: Types.ObjectId;

  status: BlogStatus;
  isFeatured: boolean;

  seo: {
    metaTitle: string;
    metaDescription: string;
    keywords: string[];
  };

  views: number;
  publishedAt?: Date;

  createdAt?: Date;
  updatedAt?: Date;
}
