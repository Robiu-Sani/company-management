import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/app/lib/connectDB';
import User from '@/app/models/user';
import { authenticate } from '@/app/utils/auth';
import {
  encryptSecret,
  getSiteSettings,
  saveSiteSettings,
} from '@/app/lib/site-settings';
import type {
  FooterContent,
  IntegrationContent,
} from '@/app/models/SiteSettings';

const fail = (message: string, status = 400) =>
  NextResponse.json({ success: false, message }, { status });
const isSafeLink = (value: string) =>
  /^(https?:\/\/|mailto:|tel:|\/(?!\/)|#)/i.test(value) &&
  !/[\r\n\\]/.test(value);

export async function GET(request: NextRequest) {
  try {
    const data = await getSiteSettings();
    const auth = await authenticate(request);
    const admin = auth
      ? await User.findById(auth.sub).select('role isActive').lean()
      : null;
    const isAdmin = Boolean(admin?.isActive && admin.role === 'admin');
    return NextResponse.json({
      success: true,
      data: {
        footer: data.footer,
        policies: data.policies,
        ...(isAdmin
          ? {
              integrations: {
                whatsapp: {
                  businessName: data.integrations.whatsapp.businessName,
                  phoneNumberId: data.integrations.whatsapp.phoneNumberId,
                  accessTokenConfigured: Boolean(
                    data.integrations.whatsapp.accessToken,
                  ),
                },
                smtp: {
                  host: data.integrations.smtp.host,
                  port: data.integrations.smtp.port,
                  secure: data.integrations.smtp.secure,
                  user: data.integrations.smtp.user,
                  fromName: data.integrations.smtp.fromName,
                  fromEmail: data.integrations.smtp.fromEmail,
                  passwordConfigured: Boolean(data.integrations.smtp.password),
                },
              },
            }
          : {}),
      },
    });
  } catch (error) {
    console.error('GET SITE SETTINGS ERROR:', error);
    return fail('Could not load site settings.', 500);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    await connectDB();
    const auth = await authenticate(request);
    if (!auth) return fail('Sign in to manage site settings.', 401);
    const admin = await User.findById(auth.sub).select('role isActive').lean();
    if (!admin?.isActive || admin.role !== 'admin')
      return fail('Administrator access required.', 403);
    const body = await request.json();
    const current = await getSiteSettings();
    const update: {
      footer?: FooterContent;
      policies?: typeof current.policies;
      integrations?: IntegrationContent;
    } = {};

    if (body.footer !== undefined) {
      if (!body.footer || typeof body.footer !== 'object')
        return fail('Footer settings are invalid.');
      const footer = { ...current.footer } as Record<string, unknown>;
      for (const [key, value] of Object.entries(body.footer)) {
        if (!(key in footer)) continue;
        if (
          ['exploreLinks', 'serviceLinks', 'accountLinks', 'socials'].includes(
            key,
          )
        ) {
          if (
            !Array.isArray(value) ||
            value.length > 30 ||
            value.some(
              (item) =>
                !item ||
                typeof item.label !== 'string' ||
                typeof item.href !== 'string' ||
                !isSafeLink(item.href.trim()),
            )
          )
            return fail(`Invalid footer links: ${key}.`);
          if (
            key === 'socials' &&
            value.some(
              (item) =>
                ![
                  'facebook',
                  'instagram',
                  'linkedin',
                  'github',
                  'youtube',
                  'x',
                ].includes(item.network),
            )
          )
            return fail('Choose a supported social network.');
          footer[key] = value.map((item) => ({
            label: item.label.trim().slice(0, 80),
            href: item.href.trim().slice(0, 500),
            ...(item.network
              ? { network: String(item.network).slice(0, 20) }
              : {}),
          }));
        } else {
          if (typeof value !== 'string' || value.length > 2000)
            return fail(`Invalid footer field: ${key}.`);
          if (
            ['ctaHref', 'websiteUrl', 'poweredByUrl'].includes(key) &&
            value.trim() &&
            !isSafeLink(value.trim())
          )
            return fail(`${key} must be a safe link.`);
          if (
            key === 'contactEmail' &&
            value.trim() &&
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
          )
            return fail('Enter a valid footer email address.');
          footer[key] = value.trim();
        }
      }
      update.footer = footer as unknown as FooterContent;
    }

    if (body.policies !== undefined) {
      if (!body.policies || typeof body.policies !== 'object')
        return fail('Policy settings are invalid.');
      const policies = { ...current.policies };
      for (const key of ['privacy', 'terms', 'cookies'] as const) {
        const supplied = body.policies[key];
        if (supplied === undefined) continue;
        if (!supplied || typeof supplied !== 'object')
          return fail(`Invalid ${key} policy.`);
        const existing = policies[key];
        const next = { ...existing };
        for (const field of [
          'title',
          'description',
          'keywords',
          'markdown',
        ] as const) {
          if (supplied[field] === undefined) continue;
          if (
            typeof supplied[field] !== 'string' ||
            supplied[field].length > (field === 'markdown' ? 100000 : 1000)
          )
            return fail(`Invalid ${key} policy ${field}.`);
          next[field] = supplied[field].trim();
        }
        next.updatedAt = new Date();
        policies[key] = next;
      }
      update.policies = policies;
    }

    if (body.integrations !== undefined) {
      if (!body.integrations || typeof body.integrations !== 'object')
        return fail('Integration settings are invalid.');
      const integrations = structuredClone(current.integrations);
      const wa = body.integrations.whatsapp;
      if (wa) {
        for (const field of ['businessName', 'phoneNumberId'] as const)
          if (wa[field] !== undefined) {
            if (typeof wa[field] !== 'string' || wa[field].length > 250)
              return fail(`Invalid WhatsApp ${field}.`);
            integrations.whatsapp[field] = wa[field].trim();
          }
        if (wa.accessToken !== undefined) {
          if (
            typeof wa.accessToken !== 'string' ||
            wa.accessToken.length > 5000
          )
            return fail('Invalid WhatsApp token.');
          integrations.whatsapp.accessToken = encryptSecret(
            wa.accessToken.trim(),
          );
        }
      }
      const smtp = body.integrations.smtp;
      if (smtp) {
        for (const field of ['host', 'user', 'fromName', 'fromEmail'] as const)
          if (smtp[field] !== undefined) {
            if (typeof smtp[field] !== 'string' || smtp[field].length > 254)
              return fail(`Invalid SMTP ${field}.`);
            integrations.smtp[field] = smtp[field].trim();
          }
        if (smtp.port !== undefined) {
          const port = Number(smtp.port);
          if (!Number.isInteger(port) || port < 1 || port > 65535)
            return fail('SMTP port must be between 1 and 65535.');
          integrations.smtp.port = port;
        }
        if (smtp.secure !== undefined) {
          if (typeof smtp.secure !== 'boolean')
            return fail('SMTP security setting is invalid.');
          integrations.smtp.secure = smtp.secure;
        }
        if (smtp.password !== undefined) {
          if (typeof smtp.password !== 'string' || smtp.password.length > 1000)
            return fail('Invalid SMTP app password.');
          integrations.smtp.password = encryptSecret(smtp.password.trim());
        }
      }
      update.integrations = integrations;
    }

    const result = await saveSiteSettings(update);
    return NextResponse.json({
      success: true,
      message: 'Settings saved.',
      data: { footer: result.footer, policies: result.policies },
    });
  } catch (error) {
    console.error('UPDATE SITE SETTINGS ERROR:', error);
    return fail('Could not save site settings.', 500);
  }
}
