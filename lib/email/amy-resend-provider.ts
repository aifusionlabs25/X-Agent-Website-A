import type { AmyEmailMessage } from './amy-email-provider.ts';
import {
    readResendProviderConfig,
    sendEmailWithResend,
    type ResendEnvironment,
    type ResendSendResult,
} from './resend-provider.ts';

export const AMY_RESEND_DEFAULT_FROM = 'Amy from X Agents <amy@aifusionlabs.app>';
export const AMY_RESEND_DEFAULT_REPLY_TO = 'amy@aifusionlabs.app';

export type AmyResendSendResult = ResendSendResult;

export function readAmyResendProviderConfig(source: ResendEnvironment = process.env) {
    return readResendProviderConfig(source, {
        fromEnvVar: 'AMY_RESEND_FROM_ADDRESS',
        defaultFrom: AMY_RESEND_DEFAULT_FROM,
        defaultReplyTo: AMY_RESEND_DEFAULT_REPLY_TO,
    });
}

export async function sendAmyEmailWithResend(
    message: AmyEmailMessage,
    options: {
        env?: ResendEnvironment;
        fetchImpl?: typeof fetch;
        idempotencyKey?: string;
    } = {},
): Promise<AmyResendSendResult> {
    return sendEmailWithResend(
        {
            ...message,
            tags: [{ name: 'agent', value: 'amy' }],
        },
        {
            ...options,
            fromEnvVar: 'AMY_RESEND_FROM_ADDRESS',
            defaultFrom: AMY_RESEND_DEFAULT_FROM,
            defaultReplyTo: AMY_RESEND_DEFAULT_REPLY_TO,
        },
    );
}
