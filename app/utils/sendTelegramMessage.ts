import { IWebsiteRequest } from '@/app/interfaces/request.interface';

interface TelegramResponse {
  ok: boolean;
  description?: string;
  result?: {
    message_id: number;
  };
}

interface TelegramSendResult {
  success: true;
  messageId: number;
}

const escapeHTML = (value: string): string => {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    };

    return entities[character];
  });
};

const formatBudget = (budget: number): string => {
  return `৳${budget.toLocaleString('en-BD')}`;
};

export const sendTelegramMessage = async (
  request: IWebsiteRequest,
): Promise<TelegramSendResult> => {
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!botToken || !chatId) {
    throw new Error('Telegram environment variables are missing.');
  }

  const contactLabels = {
    phone: 'Phone',
    whatsapp: 'WhatsApp',
    email: 'Email',
  };

  const contactMethod =
    contactLabels[request.contactMethod] || request.contactMethod;

  const contactValue =
    request.contactMethod === 'email'
      ? request.email || 'Not provided'
      : request.phoneNumber || 'Not provided';

  const text = [
    '🚀 <b>NEW WEBSITE REQUEST</b>',
    '',
    '━━━━━━━━━━━━━━━━━━',
    `<b>Website:</b> ${escapeHTML(request.websiteName)}`,
    `<b>Template:</b> ${escapeHTML(request.templateName || 'Custom Website')}`,
    '━━━━━━━━━━━━━━━━━━',
    '',
    '<b>CONTACT INFORMATION</b>',
    `<b>Method:</b> ${escapeHTML(contactMethod)}`,
    `<b>Contact:</b> ${escapeHTML(contactValue)}`,
    ...(request.email && request.contactMethod !== 'email'
      ? [`<b>Email:</b> ${escapeHTML(request.email)}`]
      : []),
    ...(request.phoneNumber && request.contactMethod === 'email'
      ? [`<b>Phone:</b> ${escapeHTML(request.phoneNumber)}`]
      : []),
    '',
    '<b>PROJECT DETAILS</b>',
    escapeHTML(request.message),
    '',
    '━━━━━━━━━━━━━━━━━━',
    `<b>Budget:</b> ${formatBudget(request.budget)} BDT`,
    `<b>Request ID:</b> <code>${escapeHTML(String(request._id || ''))}</code>`,
    `<b>Status:</b> Pending`,
    '━━━━━━━━━━━━━━━━━━',
    '',
    '📩 <i>Open your admin dashboard to manage this request.</i>',
  ].join('\n');

  const response = await fetch(
    `https://api.telegram.org/bot${botToken}/sendMessage`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: 'HTML',
        disable_web_page_preview: true,
      }),
      signal: AbortSignal.timeout(10000),
      cache: 'no-store',
    },
  );

  if (!response.ok) {
    throw new Error(`Telegram HTTP error: ${response.status}`);
  }

  const result = (await response.json()) as TelegramResponse;

  if (!result.ok || !result.result?.message_id) {
    throw new Error(result.description || 'Telegram notification failed.');
  }

  return {
    success: true,
    messageId: result.result.message_id,
  };
};
