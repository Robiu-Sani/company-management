import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import connectDB from '@/app/lib/connectDB';
import Lead from '@/app/models/Lead';
import SiteSettings from '@/app/models/SiteSettings';
import User from '@/app/models/user';
import { authenticate } from '@/app/utils/auth';
import { decryptSecret } from '@/app/lib/site-settings';
import { sendSMTPMail } from '@/app/lib/smtp';
import type { IntegrationContent } from '@/app/models/SiteSettings';

const fail = (message: string, status = 400) =>
  NextResponse.json({ success: false, message }, { status });

export async function POST(request: NextRequest) {
  try {
    await connectDB();
    const auth = await authenticate(request);
    if (!auth) return fail('Sign in to send a message.', 401);
    const admin = await User.findById(auth.sub).select('role isActive').lean();
    if (!admin?.isActive || admin.role !== 'admin')
      return fail('Administrator access required.', 403);
    const body = await request.json();
    const channel =
      body.channel === 'email' || body.channel === 'whatsapp'
        ? body.channel
        : '';
    const ids: string[] = Array.isArray(body.leadIds)
      ? [
          ...new Set<string>(
            body.leadIds.filter(
              (id: unknown): id is string =>
                typeof id === 'string' && mongoose.Types.ObjectId.isValid(id),
            ),
          ),
        ]
      : [];
    const subject =
      typeof body.subject === 'string' ? body.subject.trim().slice(0, 180) : '';
    const message = typeof body.message === 'string' ? body.message.trim() : '';
    const templateName =
      typeof body.templateName === 'string' ? body.templateName.trim() : '';
    const templateLanguage =
      typeof body.templateLanguage === 'string'
        ? body.templateLanguage.trim()
        : 'en_US';
    const templateParameters = Array.isArray(body.templateParameters)
      ? body.templateParameters
          .filter(
            (value: unknown): value is string => typeof value === 'string',
          )
          .map((value: string) => value.trim().slice(0, 500))
          .slice(0, 10)
      : [];
    if (!channel) return fail('Choose email or WhatsApp.');
    if (!ids.length || ids.length > 20)
      return fail('Choose between 1 and 20 leads for each send.');
    if (
      message.length > 5000 ||
      (!message && !(channel === 'whatsapp' && templateName))
    )
      return fail('Add a message or choose a WhatsApp template.');
    if (channel === 'email' && !subject) return fail('Add an email subject.');
    if (
      templateName &&
      (channel !== 'whatsapp' || !/^[a-z0-9_]{1,512}$/i.test(templateName))
    )
      return fail('Enter a valid approved WhatsApp template name.');
    if (
      templateLanguage.length > 20 ||
      !/^[a-z]{2,3}(?:_[A-Z]{2})?$/.test(templateLanguage)
    )
      return fail('Use a template language code such as en_US.');
    const leads = await Lead.find({ _id: { $in: ids } }).limit(20);
    if (leads.length !== ids.length)
      return fail('One or more selected leads could not be found.', 404);
    const notConsented = leads.filter((lead) => !lead.marketingConsent);
    if (notConsented.length)
      return fail(
        'Every selected lead must have recorded messaging consent.',
        403,
      );
    const missingContact = leads.filter((lead) =>
      channel === 'email' ? !lead.email : !lead.phone,
    );
    if (missingContact.length)
      return fail(
        `Add a ${channel === 'email' ? 'email address' : 'phone number'} for every selected lead first.`,
      );
    const settings = await SiteSettings.findOne({ key: 'main' }).lean();
    const integrations = (settings?.integrations || {}) as IntegrationContent;
    const sent: string[] = [];
    const failed: { id: string; reason: string }[] = [];
    for (const lead of leads) {
      try {
        let providerId = '';
        if (channel === 'email') {
          const smtp = integrations.smtp || {};
          if (!smtp.host || !smtp.user || !smtp.password)
            throw new Error('Configure SMTP under Dashboard Settings first.');
          await sendSMTPMail(
            {
              ...smtp,
              port: Number(smtp.port),
              password: decryptSecret(smtp.password),
            },
            lead.email!,
            subject,
            message,
          );
        } else {
          const wa = integrations.whatsapp || {};
          const token = decryptSecret(wa.accessToken || '');
          if (!wa.phoneNumberId || !token)
            throw new Error(
              'Configure WhatsApp Business under Dashboard Settings first.',
            );
          const version = process.env.WHATSAPP_GRAPH_API_VERSION || 'v27.0';
          const whatsappMessage = templateName
            ? {
                type: 'template',
                template: {
                  name: templateName,
                  language: { code: templateLanguage },
                  ...(templateParameters.length
                    ? {
                        components: [
                          {
                            type: 'body',
                            parameters: templateParameters.map(
                              (value: string) => ({
                                type: 'text',
                                text: value,
                              }),
                            ),
                          },
                        ],
                      }
                    : {}),
                },
              }
            : { type: 'text', text: { preview_url: false, body: message } };
          const response = await fetch(
            `https://graph.facebook.com/${version}/${encodeURIComponent(wa.phoneNumberId)}/messages`,
            {
              method: 'POST',
              headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                messaging_product: 'whatsapp',
                recipient_type: 'individual',
                to: lead.phone!.replace(/\D/g, ''),
                ...whatsappMessage,
              }),
              signal: AbortSignal.timeout(15000),
              cache: 'no-store',
            },
          );
          const result = await response.json();
          if (!response.ok)
            throw new Error(
              result.error?.message || 'WhatsApp could not send this message.',
            );
          providerId = result.messages?.[0]?.id || '';
        }
        lead.messages.push({
          channel,
          subject:
            channel === 'email'
              ? subject
              : templateName
                ? `WhatsApp template: ${templateName}`
                : '',
          message:
            message ||
            `Approved WhatsApp template: ${templateName}${templateParameters.length ? `\nParameters: ${templateParameters.join(' | ')}` : ''}`,
          sentAt: new Date(),
          providerId,
        });
        if (lead.messages.length > 100)
          lead.messages.splice(0, lead.messages.length - 100);
        await lead.save();
        sent.push(String(lead._id));
      } catch (error) {
        failed.push({
          id: String(lead._id),
          reason: error instanceof Error ? error.message : 'Message failed.',
        });
      }
    }
    return NextResponse.json(
      {
        success: failed.length === 0,
        message: `Sent ${sent.length} of ${leads.length} messages.`,
        data: { sent, failed },
      },
      { status: failed.length === leads.length ? 502 : 200 },
    );
  } catch (error) {
    console.error('SEND LEAD MESSAGES ERROR:', error);
    return fail('Could not send these messages.', 500);
  }
}
