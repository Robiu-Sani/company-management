import net from 'node:net';
import tls from 'node:tls';
import type { TLSSocket } from 'node:tls';
import type { Socket } from 'node:net';
import { randomUUID } from 'node:crypto';

type SMTPConfig = {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  password: string;
  fromName: string;
  fromEmail: string;
};

class SMTPChannel {
  private buffer = '';
  private lines: string[] = [];
  private replies: string[] = [];
  private waiting: {
    resolve: (reply: string) => void;
    reject: (error: Error) => void;
  }[] = [];
  constructor(readonly socket: Socket | TLSSocket) {
    socket.setTimeout(20000, () =>
      socket.destroy(new Error('SMTP connection timed out.')),
    );
    socket.on('data', (chunk) => {
      this.buffer += chunk.toString('utf8');
      const rows = this.buffer.split('\r\n');
      this.buffer = rows.pop() || '';
      for (const row of rows) {
        this.lines.push(row);
        if (/^\d{3} /.test(row)) {
          const reply = this.lines.join('\r\n');
          this.lines = [];
          const waiter = this.waiting.shift();
          if (waiter) waiter.resolve(reply);
          else this.replies.push(reply);
        }
      }
    });
    socket.on('error', (error) => {
      while (this.waiting.length) this.waiting.shift()!.reject(error);
    });
  }
  read() {
    const queued = this.replies.shift();
    if (queued) return Promise.resolve(queued);
    return new Promise<string>((resolve, reject) => {
      let timer: ReturnType<typeof setTimeout>;
      const waiter = {
        resolve: (reply: string) => {
          clearTimeout(timer);
          resolve(reply);
        },
        reject: (error: Error) => {
          clearTimeout(timer);
          reject(error);
        },
      };
      timer = setTimeout(() => {
        this.waiting = this.waiting.filter((item) => item !== waiter);
        reject(new Error('SMTP server did not respond.'));
      }, 20000);
      this.waiting.push(waiter);
    });
  }
  async command(value: string, expected: number) {
    this.socket.write(`${value}\r\n`);
    const reply = await this.read();
    if (Number(reply.slice(0, 3)) !== expected)
      throw new Error(
        `SMTP server rejected a command (${reply.slice(0, 300)}).`,
      );
    return reply;
  }
  detach() {
    this.socket.removeAllListeners('data');
    this.socket.removeAllListeners('error');
  }
}

function connectPlain(host: string, port: number) {
  return new Promise<Socket>((resolve, reject) => {
    const socket = net.createConnection({ host, port });
    socket.once('connect', () => resolve(socket));
    socket.once('error', reject);
  });
}
function connectTLS(host: string, port: number, socket?: Socket) {
  return new Promise<SMTPChannel>((resolve, reject) => {
    const secureSocket = tls.connect(
      socket ? { socket, servername: host } : { host, port, servername: host },
    );
    const channel = new SMTPChannel(secureSocket);
    secureSocket.once('secureConnect', () => resolve(channel));
    secureSocket.once('error', reject);
  });
}
function b64(value: string) {
  return Buffer.from(value, 'utf8').toString('base64');
}
function base64Lines(value: string) {
  return (
    b64(value)
      .match(/.{1,76}/g)
      ?.join('\r\n') || ''
  );
}
function cleanHeader(value: string) {
  return value.replace(/[\r\n\0]/g, ' ').trim();
}

export async function sendSMTPMail(
  config: SMTPConfig,
  to: string,
  subject: string,
  text: string,
) {
  const recipient = cleanHeader(to);
  const fromEmail = cleanHeader(config.fromEmail || config.user);
  if (
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient) ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fromEmail)
  )
    throw new Error('A valid sender and recipient email are required.');
  let channel: SMTPChannel | undefined;
  try {
    if (config.secure) {
      channel = await connectTLS(config.host, config.port);
    } else {
      const plain = await connectPlain(config.host, config.port);
      channel = new SMTPChannel(plain);
      const greeting = await channel.read();
      if (!greeting.startsWith('220'))
        throw new Error('SMTP server did not accept the connection.');
      await channel.command('EHLO webcraftr.local', 250);
      await channel.command('STARTTLS', 220);
      channel.detach();
      channel = await connectTLS(config.host, config.port, plain);
    }
    const greeting = await channel.read();
    if (!greeting.startsWith('220'))
      throw new Error('SMTP server did not accept the connection.');
    await channel.command('EHLO webcraftr.local', 250);
    if (config.user) {
      await channel.command('AUTH LOGIN', 334);
      await channel.command(b64(config.user), 334);
      await channel.command(b64(config.password), 235);
    }
    await channel.command(`MAIL FROM:<${fromEmail}>`, 250);
    await channel.command(`RCPT TO:<${recipient}>`, 250);
    await channel.command('DATA', 354);
    const senderName = cleanHeader(config.fromName || 'WEBCRAFTR');
    const message = [
      `From: =?UTF-8?B?${b64(senderName)}?= <${fromEmail}>`,
      `To: ${recipient}`,
      `Subject: =?UTF-8?B?${b64(cleanHeader(subject))}?=`,
      `Date: ${new Date().toUTCString()}`,
      `Message-ID: <${randomUUID()}@webcraftr.local>`,
      'MIME-Version: 1.0',
      'Content-Type: text/plain; charset=UTF-8',
      'Content-Transfer-Encoding: base64',
      '',
      base64Lines(text.replace(/\r?\n/g, '\r\n')),
      '',
    ]
      .join('\r\n')
      .replace(/\r?\n/g, '\r\n');
    channel.socket.write(`${message}.\r\n`);
    const accepted = await channel.read();
    if (!accepted.startsWith('250'))
      throw new Error(
        `SMTP server could not queue the email (${accepted.slice(0, 300)}).`,
      );
    await channel.command('QUIT', 221);
  } finally {
    channel?.socket.end();
  }
}
