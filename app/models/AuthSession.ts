import mongoose, { Model, Schema } from 'mongoose';

export interface IAuthSession {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  refreshTokenHash: string;
  userSnapshot: {
    name: string;
    email?: string;
    phone?: string;
    role: 'user' | 'admin';
    avatar?: string;
  };
  ipAddress?: string;
  userAgent?: string;
  createdAt: Date;
  lastSeenAt: Date;
  accessExpiresAt: Date;
  expiresAt: Date;
  deleteAt: Date;
  revokedAt?: Date;
  revokeReason?: string;
  legacyMigrated?: boolean;
}

const AuthSessionSchema = new Schema<IAuthSession>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    refreshTokenHash: {
      type: String,
      required: true,
      unique: true,
      select: false,
    },
    userSnapshot: {
      name: { type: String, required: true },
      email: String,
      phone: String,
      role: { type: String, enum: ['user', 'admin'], required: true },
      avatar: String,
    },
    ipAddress: { type: String, default: '' },
    userAgent: { type: String, default: '' },
    createdAt: { type: Date, default: Date.now, immutable: true },
    lastSeenAt: { type: Date, default: Date.now },
    accessExpiresAt: { type: Date, required: true },
    expiresAt: { type: Date, required: true, index: true },
    // Keep the sign-in record for 90 days, even when its refresh token expires earlier.
    deleteAt: { type: Date, required: true },
    revokedAt: { type: Date, default: null },
    revokeReason: { type: String, default: '' },
    legacyMigrated: { type: Boolean, default: false },
  },
  { versionKey: false },
);

AuthSessionSchema.index({ deleteAt: 1 }, { expireAfterSeconds: 0 });
AuthSessionSchema.index({ userId: 1, createdAt: -1 });

const AuthSession: Model<IAuthSession> =
  mongoose.models.AuthSession ||
  mongoose.model<IAuthSession>('AuthSession', AuthSessionSchema);

export default AuthSession;
