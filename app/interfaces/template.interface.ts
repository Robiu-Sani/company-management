import { Types } from 'mongoose';

export interface ITemplateImage {
  url: string;
  publicId: string;
}

export interface ITemplate {
  _id?: Types.ObjectId;

  projectName: string;
  image: ITemplateImage;
  description: string;

  category: string;
  tags: string[];

  isActive: boolean;

  createdBy: Types.ObjectId;

  createdAt?: Date;
  updatedAt?: Date;
}

export interface ICreateTemplate {
  projectName: string;
  description: string;
  category?: string;
  tags?: string[];
  isActive?: boolean;
}

export interface IUpdateTemplate {
  projectName?: string;
  description?: string;
  category?: string;
  tags?: string[];
  isActive?: boolean;
}

export interface ITemplateQuery {
  search?: string;
  category?: string;
  page?: number;
  limit?: number;
  sort?: 'random' | 'newest' | 'oldest';
}

export interface ITemplatePagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}
