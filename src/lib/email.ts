import "server-only";

type Email = { to: string; subject: string; text: string; html: string };

/**
 * Sends through Resend when RESEND_API_KEY is set. Without a key (local
 * development, or before a sending domain is verified) the message is written
 * to the server log so flows such as password reset stay testable.
 */
export async function sendEmail({ to, subject, text, html }: Email): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.info(`[email] No RESEND_API_KEY set. Would send to ${to}:\n${subject}\n${text}`);
    return;
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM ?? "Poker League <onboarding@resend.dev>",
      to,
      subject,
      text,
      html,
    }),
  });

  if (!response.ok) {
    console.error(`[email] Resend rejected the message (${response.status}): ${await response.text()}`);
  }
}
