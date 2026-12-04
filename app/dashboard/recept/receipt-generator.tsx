'use client';

import { useState } from 'react';
import { ArrowUpRight, Plus, Trash2 } from 'lucide-react';

type Item = {
  description: string;
  detail: string;
  price: number;
  discountPercent: number;
};
const input =
  'h-10 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary/30';
const initialItems: Item[] = [
  { description: 'Web Service', detail: '', price: 25000, discountPercent: 0 },
  {
    description: 'Google SEO Reset & Configuration',
    detail: '',
    price: 5000,
    discountPercent: 50,
  },
  {
    description: 'Google Analytics — Setup & Integration',
    detail: '',
    price: 7000,
    discountPercent: 30,
  },
];
const today = new Date().toISOString().slice(0, 10);

export default function ReceiptGenerator() {
  const [items, setItems] = useState<Item[]>(initialItems);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [receiptLink, setReceiptLink] = useState('');
  const [companyName, setCompanyName] = useState(
    process.env.NEXT_PUBLIC_NAME || 'CB HOUSE',
  );
  const [companyTag, setCompanyTag] = useState('We Are AI Fast');
  const [companyPhone, setCompanyPhone] = useState('+8801617688805');
  const [companyEmail, setCompanyEmail] = useState('');
  const [companyWeb, setCompanyWeb] = useState('');
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientWeb, setClientWeb] = useState('');
  const [receiptDate, setReceiptDate] = useState(today);
  const [payMethod, setPayMethod] = useState('bKash');
  const [methodCharge, setMethodCharge] = useState(0);
  const [transId, setTransId] = useState('');
  const [payTime, setPayTime] = useState('');
  const [payDate, setPayDate] = useState(today);
  const [senderNo, setSenderNo] = useState('');
  const [receiverNo, setReceiverNo] = useState('+8801617688805');
  const [verifyStatus, setVerifyStatus] = useState('VERIFIED · PAID');
  const [app1Name, setApp1Name] = useState('Rifat Rahman');
  const [app1Pos, setApp1Pos] = useState('CEO');
  const [app2Name, setApp2Name] = useState('Robius Sani');
  const [app2Pos, setApp2Pos] = useState('CTO');
  const subtotal = items.reduce(
    (sum, item) => sum + (Number(item.price) || 0),
    0,
  );
  const discount = items.reduce(
    (sum, item) =>
      sum + ((Number(item.price) || 0) * item.discountPercent) / 100,
    0,
  );
  const total = subtotal - discount + Number(methodCharge || 0);
  const money = (n: number) => `${n.toLocaleString('en-US')} Tk`;
  const updateItem = (index: number, key: keyof Item, value: string | number) =>
    setItems((all) =>
      all.map((item, i) => (i === index ? { ...item, [key]: value } : item)),
    );
  async function createReceipt(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage('');
    setReceiptLink('');
    const response = await fetch('/api/recept', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        companyName,
        companyTag,
        companyPhone,
        companyEmail,
        companyWeb,
        clientName,
        clientEmail,
        clientWeb,
        receiptDate,
        payMethod,
        methodCharge,
        transId,
        payTime,
        payDate,
        senderNo,
        receiverNo,
        verifyStatus,
        app1Name,
        app1Pos,
        app2Name,
        app2Pos,
        items,
      }),
    });
    const result = await response.json();
    if (!response.ok) setMessage(result.message || 'Could not create receipt.');
    else {
      setReceiptLink(result.link);
      setMessage(result.warning || 'Receipt created and email sent.');
    }
    setBusy(false);
  }
  const field = (
    label: string,
    value: string | number,
    set: (value: string) => void,
    type = 'text',
    required = false,
  ) => (
    <label className="text-muted-foreground block space-y-1.5 text-xs font-medium">
      {label}
      <input
        className={input}
        type={type}
        value={value}
        required={required}
        onChange={(e) => set(e.target.value)}
      />
    </label>
  );
  const box = (title: string, children: React.ReactNode) => (
    <fieldset className="border-border/70 space-y-3 rounded-xl border p-4">
      <legend className="text-muted-foreground px-1 text-xs font-semibold tracking-widest uppercase">
        {title}
      </legend>
      {children}
    </fieldset>
  );
  return (
    <div className="bg-muted/30 min-h-dvh p-4 md:p-7">
      <div className="mx-auto max-w-7xl">
        <header className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-primary text-xs font-semibold tracking-[.2em] uppercase">
              Dashboard / Recept
            </p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight">
              Payment receipt
            </h1>
            <p className="text-muted-foreground mt-1 text-sm">
              Create a receipt, email payment details, and share a private
              download link.
            </p>
          </div>
        </header>
        <div className="grid items-start gap-6 xl:grid-cols-[minmax(360px,480px)_1fr]">
          <form
            onSubmit={createReceipt}
            className="bg-card space-y-4 rounded-2xl border p-4 shadow-sm md:p-5"
          >
            {box(
              'Company',
              <>
                <div className="grid grid-cols-2 gap-3">
                  {field(
                    'Company name',
                    companyName,
                    setCompanyName,
                    'text',
                    true,
                  )}
                  {field('Tagline', companyTag, setCompanyTag)}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {field('Phone', companyPhone, setCompanyPhone)}
                  {field('Email', companyEmail, setCompanyEmail, 'email')}
                </div>
                {field('Website', companyWeb, setCompanyWeb)}
              </>,
            )}
            {box(
              'Receipt and client',
              <>
                <div className="grid grid-cols-2 gap-3">
                  {field(
                    'Receipt date',
                    receiptDate,
                    setReceiptDate,
                    'date',
                    true,
                  )}
                  {field(
                    'Client / contact name',
                    clientName,
                    setClientName,
                    'text',
                    true,
                  )}
                </div>
                {field(
                  'Client email',
                  clientEmail,
                  setClientEmail,
                  'email',
                  true,
                )}
                {field('Client website / project', clientWeb, setClientWeb)}
              </>,
            )}
            {box(
              'Service items',
              <>
                <div className="space-y-3">
                  {items.map((item, i) => (
                    <div key={i} className="bg-muted/20 rounded-lg border p-3">
                      <div className="text-muted-foreground mb-2 flex items-center justify-between text-xs font-semibold">
                        SERVICE {i + 1}
                        <button
                          type="button"
                          aria-label="Remove service"
                          className="text-destructive"
                          onClick={() =>
                            setItems(items.filter((_, index) => index !== i))
                          }
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                      <div className="grid grid-cols-[1fr_90px] gap-2">
                        <input
                          className={input}
                          placeholder="Service description"
                          value={item.description}
                          required
                          onChange={(e) =>
                            updateItem(i, 'description', e.target.value)
                          }
                        />
                        <input
                          className={input}
                          type="number"
                          min="0"
                          step="0.01"
                          placeholder="Price Tk"
                          value={item.price}
                          onChange={(e) =>
                            updateItem(i, 'price', Number(e.target.value))
                          }
                        />
                      </div>
                      <div className="mt-2 grid grid-cols-[1fr_110px] gap-2">
                        <input
                          className={input}
                          placeholder="Details (optional)"
                          value={item.detail}
                          onChange={(e) =>
                            updateItem(i, 'detail', e.target.value)
                          }
                        />
                        <select
                          className={input}
                          value={item.discountPercent}
                          onChange={(e) =>
                            updateItem(
                              i,
                              'discountPercent',
                              Number(e.target.value),
                            )
                          }
                        >
                          {[0, 10, 15, 20, 25, 30, 40, 50, 75, 100].map((n) => (
                            <option key={n} value={n}>
                              {n}% off
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium"
                  onClick={() =>
                    setItems([
                      ...items,
                      {
                        description: '',
                        detail: '',
                        price: 0,
                        discountPercent: 0,
                      },
                    ])
                  }
                >
                  <Plus size={16} /> Add service item
                </button>
              </>,
            )}
            {box(
              'Payment',
              <>
                <div className="grid grid-cols-2 gap-3">
                  <label className="text-muted-foreground block space-y-1.5 text-xs font-medium">
                    Method
                    <select
                      className={input}
                      value={payMethod}
                      onChange={(e) => setPayMethod(e.target.value)}
                    >
                      {[
                        'bKash',
                        'Nagad',
                        'Rocket',
                        'Bank Transfer',
                        'Cash',
                      ].map((m) => (
                        <option key={m}>{m}</option>
                      ))}
                    </select>
                  </label>
                  {field(
                    'Method charge (Tk)',
                    methodCharge,
                    (v) => setMethodCharge(Number(v)),
                    'number',
                  )}
                  {field('Transaction ID', transId, setTransId)}
                  {field('Payment date', payDate, setPayDate, 'date', true)}
                  {field('Payment time', payTime, setPayTime, 'time')}
                  {field('Status', verifyStatus, setVerifyStatus)}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {field('Sender number', senderNo, setSenderNo)}
                  {field('Receiver number', receiverNo, setReceiverNo)}
                </div>
              </>,
            )}
            {box(
              'Approved by',
              <>
                <div className="grid grid-cols-2 gap-3">
                  {field('Name 1', app1Name, setApp1Name)}
                  {field('Position 1', app1Pos, setApp1Pos)}
                  {field('Name 2', app2Name, setApp2Name)}
                  {field('Position 2', app2Pos, setApp2Pos)}
                </div>
              </>,
            )}
            <div className="bg-muted flex items-center justify-between rounded-xl p-4">
              <div className="text-muted-foreground text-sm">
                Amount paid
                <strong className="text-foreground mt-1 block text-xl">
                  {money(total)}
                </strong>
              </div>
              <button
                disabled={busy || !items.length}
                className="bg-primary text-primary-foreground rounded-lg px-5 py-3 text-sm font-semibold disabled:opacity-50"
              >
                {busy ? 'Creating…' : 'Create & email receipt'}
              </button>
            </div>
            {message && (
              <div className="bg-muted rounded-lg p-3 text-sm" role="status">
                {message}
                {receiptLink && (
                  <a
                    className="text-primary ml-2 inline-flex items-center gap-1 font-semibold"
                    href={receiptLink}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Open receipt <ArrowUpRight size={14} />
                  </a>
                )}
              </div>
            )}
          </form>
          <section className="rounded-2xl border bg-[#e8e8e4] p-4 md:p-8">
            <ReceiptPreview
              receiptNo="Generated when saved"
              companyName={companyName}
              companyTag={companyTag}
              companyPhone={companyPhone}
              companyEmail={companyEmail}
              companyWeb={companyWeb}
              clientName={clientName}
              clientEmail={clientEmail}
              clientWeb={clientWeb}
              receiptDate={receiptDate}
              payMethod={payMethod}
              methodCharge={Number(methodCharge) || 0}
              transId={transId}
              payTime={payTime}
              payDate={payDate}
              senderNo={senderNo}
              receiverNo={receiverNo}
              verifyStatus={verifyStatus}
              app1Name={app1Name}
              app1Pos={app1Pos}
              app2Name={app2Name}
              app2Pos={app2Pos}
              items={items}
              subtotal={subtotal}
              discount={discount}
              total={total}
              money={money}
            />
          </section>
        </div>
      </div>
    </div>
  );
}

export function ReceiptPreview(p: {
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
  items: Item[];
  subtotal: number;
  discount: number;
  total: number;
  money: (n: number) => string;
}) {
  const date = (v: string) =>
    v
      ? new Date(`${v}T00:00:00`).toLocaleDateString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        })
      : '—';
  return (
    <article
      className="receipt-paper mx-auto min-h-[760px] max-w-[800px] bg-white p-6 text-[#111] shadow-xl md:p-10"
      style={{ fontFamily: 'Arial, sans-serif' }}
    >
      <header className="flex items-start justify-between gap-4 border-b-[3px] border-black pb-4">
        <div className="flex items-center gap-3">
          <img src="/logo.png" alt="" className="h-12 w-12 object-contain" />
          <div className="h-10 w-px bg-gray-300" />
          <div>
            <h2 className="text-lg font-black">{p.companyName}</h2>
            <p className="text-[10px] tracking-[.18em] text-gray-500 uppercase">
              {p.companyTag}
            </p>
          </div>
        </div>
        <div className="text-right text-[11px] leading-5 text-gray-500">
          <div>
            <b className="text-black">Phone </b>
            {p.companyPhone}
          </div>
          <div>
            <b className="text-black">Email </b>
            {p.companyEmail || '—'}
          </div>
          <div>
            <b className="text-black">Web </b>
            {p.companyWeb || '—'}
          </div>
        </div>
      </header>
      <div className="mt-5 flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black">Payment Receipt</h1>
          <p className="mt-1 text-[11px] text-gray-500">
            Receipt No. {p.receiptNo} · Date {date(p.receiptDate)}
          </p>
        </div>
        <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-2 text-[10px] font-bold tracking-wider text-emerald-700">
          ● {p.verifyStatus}
        </span>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-3">
        <div className="rounded-lg bg-[#f4f4f2] p-3 text-xs">
          <div className="mb-2 text-[9px] font-bold tracking-widest text-gray-500 uppercase">
            Project / client
          </div>
          <div className="flex justify-between gap-2 py-1">
            <span className="text-gray-500">Website</span>
            <b>{p.clientWeb || '—'}</b>
          </div>
          <div className="flex justify-between gap-2 py-1">
            <span className="text-gray-500">Client</span>
            <b>{p.clientName || '—'}</b>
          </div>
          <div className="flex justify-between gap-2 py-1">
            <span className="text-gray-500">Delivered by</span>
            <b>{p.companyName}</b>
          </div>
        </div>
        <div className="rounded-lg bg-[#f4f4f2] p-3 text-xs">
          <div className="mb-2 text-[9px] font-bold tracking-widest text-gray-500 uppercase">
            Payment method
          </div>
          <div className="flex justify-between gap-2 py-1">
            <span className="text-gray-500">Method</span>
            <b>{p.payMethod}</b>
          </div>
          <div className="flex justify-between gap-2 py-1">
            <span className="text-gray-500">Transaction ID</span>
            <b>{p.transId || '—'}</b>
          </div>
          <div className="flex justify-between gap-2 py-1">
            <span className="text-gray-500">Method charge</span>
            <b>{p.money(p.methodCharge)}</b>
          </div>
        </div>
      </div>
      <h3 className="mt-5 mb-2 text-[9px] font-bold tracking-widest text-gray-500 uppercase">
        Service breakdown
      </h3>
      <table className="w-full border-collapse text-xs">
        <thead>
          <tr className="border-b-2 border-black text-left text-[9px] tracking-wider text-gray-500 uppercase">
            <th className="py-2">Description</th>
            <th className="py-2 text-right">List price</th>
            <th className="py-2 text-right">Discount</th>
            <th className="py-2 text-right">Net</th>
          </tr>
        </thead>
        <tbody>
          {p.items.map((item, i) => (
            <tr key={i} className="border-b border-gray-200">
              <td className="py-2">
                <b>{item.description || 'Service'}</b>
                {item.detail && (
                  <div className="mt-1 text-[10px] text-gray-500">
                    {item.detail}
                  </div>
                )}
              </td>
              <td className="py-2 text-right">{p.money(item.price)}</td>
              <td className="py-2 text-right">{item.discountPercent}%</td>
              <td className="py-2 text-right font-semibold">
                {p.money(item.price * (1 - item.discountPercent / 100))}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mt-4 ml-auto max-w-xs space-y-2 text-xs">
        <div className="flex justify-between">
          <span>Subtotal</span>
          <b>{p.money(p.subtotal)}</b>
        </div>
        <div className="flex justify-between text-emerald-700">
          <span>Total discount</span>
          <b>−{p.money(p.discount)}</b>
        </div>
        <div className="flex justify-between border-t-2 border-black pt-2 text-base font-black">
          <span>Amount paid</span>
          <b>{p.money(p.total)}</b>
        </div>
      </div>
      <div className="mt-5 flex justify-between rounded-lg bg-[#f4f4f2] p-4">
        <div className="grid flex-1 grid-cols-2 gap-x-5 gap-y-3 text-[10px]">
          <div>
            <span className="text-gray-500">Sender number</span>
            <b className="block">{p.senderNo || '—'}</b>
          </div>
          <div>
            <span className="text-gray-500">Receiver number</span>
            <b className="block">{p.receiverNo || '—'}</b>
          </div>
          <div>
            <span className="text-gray-500">Date & time</span>
            <b className="block">
              {date(p.payDate)}
              {p.payTime ? `, ${p.payTime}` : ''}
            </b>
          </div>
          <div>
            <span className="text-gray-500">Paid via</span>
            <b className="block">{p.payMethod}</b>
          </div>
        </div>
        <div className="ml-3 grid size-20 place-items-center border-4 border-double border-gray-300 text-[9px] font-bold text-gray-400">
          PAID
          <br />
          {date(p.payDate)}
        </div>
      </div>
      <div className="mt-7 grid grid-cols-2 gap-10">
        {[
          [p.app1Name, p.app1Pos, '/s1.png'],
          [p.app2Name, p.app2Pos, '/s2.png'],
        ].map(([name, pos, src]) => (
          <div key={name} className="text-center">
            <img
              src={src}
              alt={`${name} signature`}
              className="mx-auto h-10 max-w-36 object-contain"
            />
            <div className="border-t border-gray-400 pt-1 text-[10px]">
              <b>{name}</b>
              <div className="text-gray-500">
                {pos}, {p.companyName}
              </div>
            </div>
          </div>
        ))}
      </div>
      <footer className="mt-6 flex justify-between border-t pt-3 text-[8px] text-gray-500">
        <span>{p.companyWeb}</span>
        <span>System-generated payment receipt</span>
        <span>{p.companyPhone}</span>
      </footer>
    </article>
  );
}
