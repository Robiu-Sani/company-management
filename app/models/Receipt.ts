import mongoose, { Model, Schema } from 'mongoose';

export type ReceiptItem = {
  description: string;
  detail: string;
  price: number;
  discountPercent: number;
};
export type ReceiptData = {
  companyName: string;
  companyTag: string;
  companyPhone: string;
  companyEmail: string;
  companyWeb: string;
  receiptNo: string;
  receiptDate: Date;
  clientName: string;
  clientEmail: string;
  clientWeb: string;
  items: ReceiptItem[];
  payMethod: string;
  methodCharge: number;
  transId: string;
  payTime: string;
  payDate: Date;
  senderNo: string;
  receiverNo: string;
  verifyStatus: string;
  app1Name: string;
  app1Pos: string;
  app2Name: string;
  app2Pos: string;
};
export interface IReceipt extends ReceiptData {
  _id: mongoose.Types.ObjectId;
  createdAt: Date;
}
const ItemSchema = new Schema<ReceiptItem>(
  {
    description: { type: String, required: true },
    detail: { type: String, default: '' },
    price: { type: Number, min: 0, required: true },
    discountPercent: { type: Number, min: 0, max: 100, required: true },
  },
  { _id: false },
);
const ReceiptSchema = new Schema<IReceipt>(
  {
    companyName: { type: String, required: true },
    companyTag: { type: String, default: '' },
    companyPhone: { type: String, default: '' },
    companyEmail: { type: String, default: '' },
    companyWeb: { type: String, default: '' },
    receiptNo: { type: String, required: true, unique: true },
    receiptDate: { type: Date, required: true },
    clientName: { type: String, required: true },
    clientEmail: { type: String, required: true },
    clientWeb: { type: String, default: '' },
    items: { type: [ItemSchema], required: true },
    payMethod: { type: String, required: true },
    methodCharge: { type: Number, default: 0 },
    transId: { type: String, default: '' },
    payTime: { type: String, default: '' },
    payDate: { type: Date, required: true },
    senderNo: { type: String, default: '' },
    receiverNo: { type: String, default: '' },
    verifyStatus: { type: String, required: true },
    app1Name: { type: String, default: '' },
    app1Pos: { type: String, default: '' },
    app2Name: { type: String, default: '' },
    app2Pos: { type: String, default: '' },
  },
  { timestamps: true, versionKey: false },
);
const Receipt: Model<IReceipt> =
  mongoose.models.Receipt || mongoose.model<IReceipt>('Receipt', ReceiptSchema);
export default Receipt;
