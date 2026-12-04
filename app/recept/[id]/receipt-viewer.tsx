'use client';
import { useEffect, useState } from 'react';
import { Download, LoaderCircle } from 'lucide-react';
import { ReceiptPreview } from '@/app/dashboard/recept/receipt-generator';

type Receipt = {
  _id: string;
  receiptNo: string;
  companyName: string;
  companyTag: string;
  companyPhone: string;
  companyEmail: string;
  companyWeb: string;
  clientName: string;
  clientEmail: string;
  clientWeb: string;
  receiptDate: string;
  payMethod: string;
  methodCharge: number;
  transId: string;
  payTime: string;
  payDate: string;
  senderNo: string;
  receiverNo: string;
  verifyStatus: string;
  app1Name: string;
  app1Pos: string;
  app2Name: string;
  app2Pos: string;
  items: {
    description: string;
    detail: string;
    price: number;
    discountPercent: number;
  }[];
};
const dateInput = (v: string) => new Date(v).toISOString().slice(0, 10);
export default function ReceiptViewer({ id }: { id: string }) {
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    fetch(`/api/recept/${encodeURIComponent(id)}`)
      .then(async (r) => {
        if (!r.ok) throw new Error();
        const data = await r.json();
        setReceipt(data.receipt);
      })
      .catch(() => setReceipt(null))
      .finally(() => setLoading(false));
  }, [id]);
  if (loading)
    return (
      <main className="grid min-h-dvh place-items-center">
        <LoaderCircle className="animate-spin" />
      </main>
    );
  if (!receipt)
    return (
      <main className="grid min-h-dvh place-items-center p-6 text-center">
        <div>
          <h1 className="text-2xl font-bold">Receipt unavailable</h1>
          <p className="text-muted-foreground mt-2">
            This link may be incorrect or the receipt was removed.
          </p>
        </div>
      </main>
    );
  const items = receipt.items || [];
  const subtotal = items.reduce((sum, item) => sum + item.price, 0);
  const discount = items.reduce(
    (sum, item) => sum + (item.price * item.discountPercent) / 100,
    0,
  );
  const total = subtotal - discount + receipt.methodCharge;
  const money = (n: number) => `${n.toLocaleString('en-US')} Tk`;
  return (
    <main className="min-h-dvh bg-[#e8e8e4] p-4 md:p-10">
      <div className="mx-auto max-w-[900px]">
        <div className="receipt-actions mb-4 flex items-center justify-between">
          <p className="text-sm text-gray-600">Receipt {receipt.receiptNo}</p>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-lg bg-black px-4 py-2.5 text-sm font-semibold text-white"
          >
            <Download size={16} /> Download PDF
          </button>
        </div>
        <ReceiptPreview
          receiptNo={receipt.receiptNo}
          companyName={receipt.companyName}
          companyTag={receipt.companyTag}
          companyPhone={receipt.companyPhone}
          companyEmail={receipt.companyEmail}
          companyWeb={receipt.companyWeb}
          clientName={receipt.clientName}
          clientEmail={receipt.clientEmail}
          clientWeb={receipt.clientWeb}
          receiptDate={dateInput(receipt.receiptDate)}
          payMethod={receipt.payMethod}
          methodCharge={receipt.methodCharge}
          transId={receipt.transId}
          payTime={receipt.payTime}
          payDate={dateInput(receipt.payDate)}
          senderNo={receipt.senderNo}
          receiverNo={receipt.receiverNo}
          verifyStatus={receipt.verifyStatus}
          app1Name={receipt.app1Name}
          app1Pos={receipt.app1Pos}
          app2Name={receipt.app2Name}
          app2Pos={receipt.app2Pos}
          items={items}
          subtotal={subtotal}
          discount={discount}
          total={total}
          money={money}
        />
      </div>
    </main>
  );
}
