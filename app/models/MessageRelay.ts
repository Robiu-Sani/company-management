import mongoose, { Model, Schema, Types } from 'mongoose';

export interface IMessageRelay {
  _id?: Types.ObjectId;
  sender: Types.ObjectId;
  recipient: Types.ObjectId;
  senderName: string;
  senderEmail?: string;
  senderPhone?: string;
  senderAvatar?: string;
  recipientName: string;
  text: string;
  imageData?: string;
  createdAt: Date;
  deleteAt: Date;
}

const MessageRelaySchema = new Schema<IMessageRelay>(
  {
    sender: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    recipient: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    senderName: { type: String, required: true },
    senderEmail: { type: String, default: '' },
    senderPhone: { type: String, default: '' },
    senderAvatar: { type: String, default: '' },
    recipientName: { type: String, required: true },
    text: { type: String, default: '', maxlength: 4000 },
    imageData: { type: String, default: '' },
    createdAt: { type: Date, default: Date.now, required: true },
    deleteAt: {
      type: Date,
      required: true,
      default: () => new Date(Date.now() + 30 * 86400000),
    },
  },
  { versionKey: false },
);

MessageRelaySchema.index({ recipient: 1, createdAt: 1 });
MessageRelaySchema.index({ deleteAt: 1 }, { expireAfterSeconds: 0 });

const MessageRelay: Model<IMessageRelay> =
  mongoose.models.MessageRelay ||
  mongoose.model<IMessageRelay>('MessageRelay', MessageRelaySchema);
export default MessageRelay;
