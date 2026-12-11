import { sendAmyEmailWithResend } from '../email/amy-email-provider.ts';

type VerificationEmailOptions = {
    env?: NodeJS.ProcessEnv;
    fetchImpl?: typeof fetch;
};

export async function sendAmyAnamAccessVerificationEmail(input: {
    email: string;
    displayName: string;
    verificationCode: string;
}, options: VerificationEmailOptions = {}) {
    if (!/^\d{6}$/.test(input.verificationCode)) {
        throw new Error('Amy access verification code was invalid');
    }
    const code = input.verificationCode;
    const firstName = input.displayName.trim().split(/\s+/)[0] || 'there';
    return sendAmyEmailWithResend({
        to: input.email,
        subject: 'Your private access code for Amy',
        text: [
            `Hi ${firstName},`,
            '',
            'Use this one-time access code to begin your private preview with Amy:',
            '',
            code,
            '',
            'This code expires in 10 minutes. If you did not request it, you can safely ignore this message.',
            '',
            'AI Fusion Labs',
        ].join('\n'),
        html: [
            '<div style="font-family:Arial,sans-serif;line-height:1.6;color:#172033;max-width:480px">',
            `<p>Hi ${firstName},</p>`,
            '<p>Use this one-time access code to begin your private preview with Amy:</p>',
            `<p style="font-size:32px;font-weight:700;letter-spacing:8px;margin:24px 0;color:#4f46e5">${code}</p>`,
            '<p style="font-size:13px;color:#475467">This code expires in 10 minutes. If you did not request it, you can safely ignore this message.</p>',
            '<p style="font-size:13px;color:#667085;margin-top:24px">AI Fusion Labs</p>',
            '</div>',
        ].join(''),
    }, {
        fetchImpl: options.fetchImpl,
        env: options.env,
    });
}
