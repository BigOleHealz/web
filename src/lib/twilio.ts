/**
 * Twilio SMS helper.
 *
 * In development (no TWILIO_ACCOUNT_SID configured), logs the message instead
 * of sending it so you can test the invite flow without real credentials.
 */
import twilio from "twilio";

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const fromPhone = process.env.TWILIO_PHONE ?? "";

export interface SmsResult {
  sid: string | null;
  /** true when the message was only logged, not sent (dev mode) */
  simulated: boolean;
}

export async function sendSms(
  to: string,
  body: string
): Promise<SmsResult> {
  if (!accountSid || !authToken) {
    console.log(`[twilio dev] SMS to ${to}:\n${body}`);
    return { sid: null, simulated: true };
  }

  const client = twilio(accountSid, authToken);
  const message = await client.messages.create({ body, from: fromPhone, to });
  return { sid: message.sid, simulated: false };
}
