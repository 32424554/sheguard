// lib/notify/index.ts
export type Channel = 'sms' | 'email' | 'whatsapp';
export type SendResult =
  | { status: 'sent'; providerId: string }
  | { status: 'failed'; error: string }
  | { status: 'not_configured'; error: string };

export interface Notifier {
  send(to: { phone?: string; email?: string }, body: string): Promise<SendResult>;
}

// lib/notify/twilio.ts
import twilio from 'twilio';
import type { Notifier, SendResult } from './index';

export const twilioSms: Notifier = {
  async send(to, body): Promise<SendResult> {
    const sid = process.env.TWILIO_ACCOUNT_SID;
    const token = process.env.TWILIO_AUTH_TOKEN;
    const from = process.env.TWILIO_FROM_NUMBER;
    if (!sid || !token || !from) {
      return { status: 'not_configured', error: 'Twilio env vars missing' };
    }
    if (!to.phone) return { status: 'failed', error: 'No phone number' };
    try {
      const client = twilio(sid, token);
      const msg = await client.messages.create({ from, to: to.phone, body });
      return { status: 'sent', providerId: msg.sid };
    } catch (e: any) {
      return { status: 'failed', error: e.message ?? 'Twilio error' };
    }
  },
};

// lib/notify/resend.ts
import { Resend } from 'resend';
import type { Notifier, SendResult } from './index';

export const resendEmail: Notifier = {
  async send(to, body): Promise<SendResult> {
    const key = process.env.RESEND_API_KEY;
    const from = process.env.RESEND_FROM_EMAIL;
    if (!key || !from) return { status: 'not_configured', error: 'Resend env vars missing' };
    if (!to.email) return { status: 'failed', error: 'No email address' };
    try {
      const resend = new Resend(key);
      const { data, error } = await resend.emails.send({
        from, to: to.email,
        subject: 'SHEGUARD emergency alert',
        text: body,
      });
      if (error) return { status: 'failed', error: error.message };
      return { status: 'sent', providerId: data!.id };
    } catch (e: any) {
      return { status: 'failed', error: e.message ?? 'Resend error' };
    }
  },
};
