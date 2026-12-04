import { Types } from 'mongoose';

export type ContactMethod = 'phone' | 'whatsapp' | 'email';

export type RequestStatus =
  'pending' | 'contacted' | 'in_progress' | 'completed' | 'cancelled';

export type TelegramNotificationStatus = 'pending' | 'sent' | 'failed';

export interface IWebsiteRequest {
  _id?: Types.ObjectId;

  websiteName: string;
  templateName?: string;

  contactMethod: ContactMethod;
  phoneNumber?: string;
  email?: string;

  message: string;
  budget: number;

  status: RequestStatus;
  adminNote?: string;

  telegramNotification: TelegramNotificationStatus;
  telegramMessageId?: number;

  createdAt?: Date;
  updatedAt?: Date;
}

export interface ICreateWebsiteRequest {
  websiteName: string;
  templateName?: string;
  contactMethod: ContactMethod;
  phoneNumber?: string;
  email?: string;
  message: string;
  budget: number;
}

export interface IUpdateWebsiteRequest {
  status?: RequestStatus;
  adminNote?: string;
}

export interface IRequestPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}
