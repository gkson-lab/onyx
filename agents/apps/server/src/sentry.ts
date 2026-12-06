// Sentry: the server's errors, request timings and warnings go to Sentry so breakages get noticed. Messages, texts,
// prompts, replies, phone numbers and keys are never sent: request data and the AI integrations (which can record
// prompts) are left out, and anything shaped like a key or a phone number is replaced. ONYX_SENTRY=0 turns it off.
import * as Sentry from '@sentry/node';

const DSN = 'https://02c38e5f5bd9e3fe2b3c1a7fefc3b6fc@o4512556870402048.ingest.us.sentry.io/4512556964577280';
const PRIVATE = /\b(sk-[\w-]{8,}|Bearer\s+[\w.~+/-]+=*|ghp_\w{20,}|\+?\d[\d\s().-]{8,}\d)/g;
const redact = (s: string) => s.replace(PRIVATE, '[hidden]');

export function startSentry(): void {
	if (process.env.ONYX_SENTRY === '0') return;
	Sentry.init({
		dsn: process.env.ONYX_SENTRY_DSN || DSN,
		release: 'onyx-agents@0.1.0',
		environment: process.env.ONYX_ENV ?? 'production',
		includeServerName: false,
		tracesSampleRate: 0.1,
		initialScope: { tags: { component: 'agents-server' } },
		integrations: (all) => all.filter((i) => !/ai|anthropic|openai|google|langchain|langgraph|mcp|mistral|groq|mastra|RequestData|LocalVariables/i.test(i.name)),
		beforeSend(event) {
			delete event.request;
			delete event.user;
			delete event.extra;
			if (event.message) event.message = redact(event.message);
			for (const ex of event.exception?.values ?? []) if (ex.value) ex.value = redact(ex.value);
			event.breadcrumbs = event.breadcrumbs?.map((b) => ({ ...b, message: b.message && redact(b.message), data: undefined }));
			return event;
		},
		beforeSendLog: (log) => ({ ...log, message: redact(String(log.message)) }),
	});
}

export { Sentry };
