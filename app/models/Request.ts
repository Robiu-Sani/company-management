import mongoose, { Document, Model, Schema, Types } from 'mongoose';

import {
  IWebsiteRequest,
  ContactMethod,
  RequestStatus,
  TelegramNotificationStatus,
} from '@/app/interfaces/request.interface';

export interface IWebsiteRequestDocument extends IWebsiteRequest, Document {
  _id: Types.ObjectId;
}

const WebsiteRequestSchema = new Schema<IWebsiteRequestDocument>(
  {
    websiteName: {
      type: String,
      required: [true, 'Website name is required.'],
      trim: true,
      minlength: 2,
      maxlength: 150,
    },

    templateName: {
      type: String,
      trim: true,
      maxlength: 150,
      default: undefined,
    },

    contactMethod: {
      type: String,
      enum: ['phone', 'whatsapp', 'email'] satisfies ContactMethod[],
      required: true,
    },

    phoneNumber: {
      type: String,
      trim: true,
      maxlength: 30,
      default: undefined,
    },

    email: {
      type: String,
      trim: true,
      lowercase: true,
      maxlength: 254,
      default: undefined,
    },

    message: {
      type: String,
      required: [true, 'Project details are required.'],
      trim: true,
      minlength: 5,
      maxlength: 5000,
    },

    budget: {
      type: Number,
      required: [true, 'Budget is required.'],
      min: 0,
      max: 1000000000,
    },

    status: {
      type: String,
      enum: [
        'pending',
        'contacted',
        'in_progress',
        'completed',
        'cancelled',
      ] satisfies RequestStatus[],
      default: 'pending',
      index: true,
    },

    adminNote: {
      type: String,
      trim: true,
      maxlength: 3000,
      default: '',
    },

    telegramNotification: {
      type: String,
      enum: [
        'pending',
        'sent',
        'failed',
      ] satisfies TelegramNotificationStatus[],
      default: 'pending',
    },

    telegramMessageId: {
      type: Number,
      default: undefined,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

// Admin filtering and sorting
WebsiteRequestSchema.index({
  status: 1,
  createdAt: -1,
});

WebsiteRequestSchema.index({
  contactMethod: 1,
  createdAt: -1,
});

WebsiteRequestSchema.index({
  budget: 1,
  createdAt: -1,
});

const WebsiteRequest: Model<IWebsiteRequestDocument> =
  mongoose.models.WebsiteRequest ||
  mongoose.model<IWebsiteRequestDocument>(
    'WebsiteRequest',
    WebsiteRequestSchema,
  );

export default WebsiteRequest;
