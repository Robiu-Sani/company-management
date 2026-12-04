import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import connectDB from '@/app/lib/connectDB';
import User from '@/app/models/user';
import MessageRelay from '@/app/models/MessageRelay';
import { authenticate } from '@/app/utils/auth';

const jsonError = (message: string, status = 400) =>
  NextResponse.json({ success: false, message }, { status });

export async function GET(request: NextRequest) {
  try {
    await connectDB();
    const auth = await authenticate(request);
    if (!auth) return jsonError('Sign in to check messages.', 401);
    const messages = await MessageRelay.find({
      recipient: auth.sub,
      deleteAt: { $gt: new Date() },
    })
      .sort({ createdAt: 1 })
      .limit(50)
      .lean();
    return NextResponse.json({
      success: true,
      data: messages.map((message) => ({
        id: String(message._id),
        senderId: String(message.sender),
        recipientId: String(message.recipient),
        senderName: message.senderName,
        senderEmail: message.senderEmail || '',
        senderPhone: message.senderPhone || '',
        senderAvatar: message.senderAvatar || '',
        recipientName: message.recipientName,
        text: message.text,
        imageData: message.imageData || '',
        createdAt: message.createdAt,
      })),
    });
  } catch (error) {
    console.error('GET MESSAGE RELAY ERROR:', error);
    return jsonError('Could not receive messages.', 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectDB();
    const auth = await authenticate(request);
    if (!auth) return jsonError('Sign in to send messages.', 401);
    const body = await request.json();

    if (body.action === 'ack') {
      const ids = Array.isArray(body.ids)
        ? body.ids
            .filter(
              (id: unknown): id is string =>
                typeof id === 'string' && mongoose.Types.ObjectId.isValid(id),
            )
            .slice(0, 50)
        : [];
      if (ids.length)
        await MessageRelay.deleteMany({
          _id: { $in: ids },
          recipient: auth.sub,
        });
      return NextResponse.json({ success: true });
    }

    const recipientId =
      typeof body.recipientId === 'string' ? body.recipientId : '';
    if (
      !mongoose.Types.ObjectId.isValid(recipientId) ||
      recipientId === auth.sub
    )
      return jsonError('Choose a valid person to message.');
    const text = typeof body.text === 'string' ? body.text.trim() : '';
    const imageData = typeof body.imageData === 'string' ? body.imageData : '';
    if (text.length > 4000)
      return jsonError('Messages can contain up to 4,000 characters.');
    if (!text && !imageData) return jsonError('Add a message or image first.');
    if (imageData) {
      const match = imageData.match(
        /^data:(image\/(?:jpeg|png|webp|gif));base64,([A-Za-z0-9+/]+=*)$/,
      );
      if (!match) return jsonError('Choose a PNG, JPEG, WebP, or GIF image.');
      const sizeBytes = Math.floor((match[2].length * 3) / 4);
      if (sizeBytes > 4 * 1024 * 1024)
        return jsonError('Images must be 4 MB or smaller.');
    }

    const [sender, recipient] = await Promise.all([
      User.findById(auth.sub).select('name email phone avatar isActive').lean(),
      User.findOne({ _id: recipientId, isActive: true }).select('name').lean(),
    ]);
    if (!sender?.isActive)
      return jsonError('Your account is not available.', 403);
    if (!recipient) return jsonError('This account is not available.', 404);
    const message = await MessageRelay.create({
      sender: auth.sub,
      recipient: recipientId,
      senderName: sender.name,
      senderEmail: sender.email || '',
      senderPhone: sender.phone || '',
      senderAvatar: sender.avatar || '',
      recipientName: recipient.name,
      text,
      imageData,
      deleteAt: new Date(Date.now() + 30 * 86400000),
    });
    return NextResponse.json(
      {
        success: true,
        data: {
          id: String(message._id),
          senderId: auth.sub,
          recipientId,
          senderName: sender.name,
          senderEmail: sender.email || '',
          senderPhone: sender.phone || '',
          senderAvatar: sender.avatar || '',
          recipientName: recipient.name,
          text,
          imageData,
          createdAt: message.createdAt,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error('POST MESSAGE RELAY ERROR:', error);
    return jsonError('Could not send this message.', 500);
  }
}
