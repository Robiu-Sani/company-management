import { NextRequest, NextResponse } from 'next/server';
import { randomUUID } from 'node:crypto';
import connectDB from '@/app/lib/connectDB';
import Receipt from '@/app/models/Receipt';
import SiteSettings from '@/app/models/SiteSettings';
import User from '@/app/models/user';
import { authenticate } from '@/app/utils/auth';
import { decryptSecret } from '@/app/lib/site-settings';
import { sendSMTPMail } from '@/app/lib/smtp';

const fail = (message: string, status = 400) =>
  NextResponse.json({ success: false, message }, { status });
const text = (value: unknown, max = 250) =>
  typeof value === 'string' ? value.trim().slice(0, max) : '';

export async function POST(request: NextRequest) {
  try {
    const auth = await authenticate(request);
    if (!auth) return fail('Sign in to create a receipt.', 401);
    await connectDB();
    const admin = await User.findById(auth.sub).select('role isActive').lean();
    if (!admin?.isActive || admin.role !== 'admin')
      return fail('Administrator access required.', 403);
    const body = await request.json();
    const items = Array.isArray(body.items)
      ? body.items
          .slice(0, 30)
          .map((item: Record<string, unknown>) => ({
            description: text(item.description, 160),
            detail: text(item.detail, 250),
            price: Number(item.price),
            discountPercent: Number(item.discountPercent),
          }))
      : [];
    if (
      !text(body.clientName, 120) ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text(body.clientEmail, 254))
    )
      return fail('Enter the client name and a valid email address.');
    if (
      !items.length ||
      items.some(
        (item: {
          description: string;
          price: number;
          discountPercent: number;
        }) =>
          !item.description ||
          !Number.isFinite(item.price) ||
          item.price < 0 ||
          !Number.isFinite(item.discountPercent) ||
          item.discountPercent < 0 ||
          item.discountPercent > 100,
      )
    )
      return fail('Add at least one valid service item.');
    const now = new Date();
    const receipt = await Receipt.create({
      companyName:
        text(body.companyName, 120) ||
        process.env.NEXT_PUBLIC_NAME ||
        'WEBCRAFTR',
      companyTag: text(body.companyTag, 120),
      companyPhone: text(body.companyPhone, 60),
      companyEmail: text(body.companyEmail, 254),
      companyWeb: text(body.companyWeb, 180),
      receiptNo: `CB-${now.toISOString().slice(0, 10).replaceAll('-', '')}-${randomUUID().slice(0, 6).toUpperCase()}`,
      receiptDate: body.receiptDate ? new Date(body.receiptDate) : now,
      clientName: text(body.clientName, 120),
      clientEmail: text(body.clientEmail, 254).toLowerCase(),
      clientWeb: text(body.clientWeb, 180),
      items,
      payMethod: text(body.payMethod, 60) || 'bKash',
      methodCharge: Math.max(0, Number(body.methodCharge) || 0),
      transId: text(body.transId, 120),
      payTime: text(body.payTime, 20),
      payDate: body.payDate ? new Date(body.payDate) : now,
      senderNo: text(body.senderNo, 60),
      receiverNo: text(body.receiverNo, 60),
      verifyStatus: text(body.verifyStatus, 40) || 'VERIFIED · PAID',
      app1Name: text(body.app1Name, 100),
      app1Pos: text(body.app1Pos, 100),
      app2Name: text(body.app2Name, 100),
      app2Pos: text(body.app2Pos, 100),
    });
    const baseUrl = (
      process.env.NEXT_PUBLIC_APP_URL || new URL(request.url).origin
    ).replace(/\/$/, '');
    const link = `${baseUrl}/recept/${receipt._id}`;
    const settings = await SiteSettings.findOne({ key: 'main' }).lean();
    const smtp = settings?.integrations?.smtp;
    if (!smtp?.host || !smtp.user || !smtp.password)
      return NextResponse.json({
        success: true,
        link,
        warning:
          'Receipt saved, but SMTP is not configured. Configure it in Dashboard Settings to send email.',
      });
    const subtotal = items.reduce(
      (sum: number, item: { price: number }) => sum + item.price,
      0,
    );
    const discount = items.reduce(
      (sum: number, item: { price: number; discountPercent: number }) =>
        sum + (item.price * item.discountPercent) / 100,
      0,
    );
    const total = subtotal - discount + (Number(body.methodCharge) || 0);
    const details = items
      .map(
        (item: {
          description: string;
          detail: string;
          price: number;
          discountPercent: number;
        }) =>
          `• ${item.description}${item.detail ? ` — ${item.detail}` : ''}: ${item.price.toLocaleString()} Tk (${item.discountPercent}% discount)`,
      )
      .join('\n');
    const email = [
      `Hello ${text(body.clientName, 120)},`,
      '',
      `Thank you for your payment to ${text(body.companyName, 120) || 'our team'}.`,
      '',
      `Receipt: ${receipt.receiptNo}`,
      `Project: ${text(body.clientWeb, 180) || '—'}`,
      `Payment method: ${receipt.payMethod}`,
      `Transaction ID: ${receipt.transId || '—'}`,
      `Payment date: ${receipt.payDate.toLocaleDateString()}`,
      `Status: ${receipt.verifyStatus}`,
      '',
      'Services:',
      details,
      '',
      `Subtotal: ${subtotal.toLocaleString()} Tk`,
      `Discount: ${discount.toLocaleString()} Tk`,
      `Payment charge: ${receipt.methodCharge.toLocaleString()} Tk`,
      `Amount paid: ${total.toLocaleString()} Tk`,
      '',
      `View and download your receipt: ${link}`,
      '',
      'Regards,',
      receipt.companyName,
    ].join('\n');
    try {
      await sendSMTPMail(
        {
          ...smtp,
          port: Number(smtp.port),
          password: decryptSecret(smtp.password),
        },
        receipt.clientEmail,
        `Payment receipt ${receipt.receiptNo}`,
        email,
      );
      return NextResponse.json({ success: true, link });
    } catch (error) {
      return NextResponse.json({
        success: true,
        link,
        warning:
          error instanceof Error
            ? `Receipt saved, but email failed: ${error.message}`
            : 'Receipt saved, but email failed.',
      });
    }
  } catch (error) {
    console.error('RECEIPT CREATE ERROR:', error);
    return fail('Could not create the receipt.', 500);
  }
}
