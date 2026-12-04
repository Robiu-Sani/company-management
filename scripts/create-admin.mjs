import nextEnv from '@next/env';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';

nextEnv.loadEnvConfig(process.cwd());

const [emailArg, phoneArg] = process.argv.slice(2);
const email = emailArg?.trim().toLowerCase();
const phone = phoneArg?.trim();

if (!email || !phone || !process.env.MONGODB_URI) {
  console.error('Usage: npm run admin:create -- <email> <phone>');
  process.exit(1);
}

if (!process.stdin.isTTY) {
  console.error(
    'Run this command in an interactive terminal to enter the password securely.',
  );
  process.exit(1);
}

function readHidden(prompt) {
  return new Promise((resolve, reject) => {
    const stdin = process.stdin;
    let value = '';
    process.stdout.write(prompt);
    stdin.setRawMode(true);
    stdin.resume();
    const onData = (chunk) => {
      for (const char of chunk.toString('utf8')) {
        if (char === '\u0003') {
          stdin.setRawMode(false);
          stdin.pause();
          stdin.removeListener('data', onData);
          reject(new Error('Cancelled.'));
          return;
        }
        if (char === '\r' || char === '\n') {
          stdin.setRawMode(false);
          stdin.pause();
          stdin.removeListener('data', onData);
          process.stdout.write('\n');
          resolve(value);
          return;
        }
        if (char === '\u007f' || char === '\b') {
          value = value.slice(0, -1);
        } else {
          value += char;
        }
      }
    };
    stdin.on('data', onData);
  });
}

try {
  const password = await readHidden('Admin password (input hidden): ');
  if (password.length < 8 || password.length > 128) {
    throw new Error('Password must be between 8 and 128 characters.');
  }

  await mongoose.connect(process.env.MONGODB_URI, {
    serverSelectionTimeoutMS: 10000,
  });
  const users = mongoose.connection.collection('users');
  const matches = await users.find({ $or: [{ email }, { phone }] }).toArray();

  if (matches.length > 1) {
    throw new Error(
      'The email and phone belong to different accounts. Resolve that conflict before retrying.',
    );
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const now = new Date();
  const account = matches[0];

  if (account) {
    await users.updateOne(
      { _id: account._id },
      {
        $set: {
          email,
          phone,
          password: passwordHash,
          role: 'admin',
          isActive: true,
          isEmployee: false,
          isEmployeeApproved: false,
          updatedAt: now,
        },
      },
    );
    console.log('Existing account updated with admin access.');
  } else {
    await users.insertOne({
      name: 'Admin',
      email,
      phone,
      password: passwordHash,
      role: 'admin',
      isActive: true,
      isEmployee: false,
      isEmployeeApproved: false,
      isVerified: false,
      isEmailVerified: false,
      isPhoneVerified: false,
      createdAt: now,
      updatedAt: now,
    });
    console.log('Admin account created.');
  }
} catch (error) {
  console.error(
    error instanceof Error ? error.message : 'Failed to create admin account.',
  );
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
