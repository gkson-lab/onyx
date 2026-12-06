'use client';
// Sentry: errors and page-load timings from the app, so breakages get noticed. No messages, prompts or replies:
// console lines and breadcrumb data stay out. The server reports its own errors (apps/server/src/sentry.ts).
import * as Sentry from '@sentry/react';

if (typeof window !== 'undefined' && !Sentry.getClient()) {
	Sentry.init({
		dsn: 'https://02c38e5f5bd9e3fe2b3c1a7fefc3b6fc@o4512556870402048.ingest.us.sentry.io/4512556964577280',
		environment: process.env.NODE_ENV,
		initialScope: { tags: { component: 'agents-web' } },
		integrations: [Sentry.browserTracingIntegration()],
		tracesSampleRate: 0.1,
		tracePropagationTargets: [],
		beforeBreadcrumb: (b) => (b.category === 'console' ? null : { ...b, message: undefined, data: undefined }),
	});
}

export function SentryInit() {
	return null;
}
