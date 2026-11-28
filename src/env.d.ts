/// <reference types="astro/client" />

interface Window {
	dataLayer: unknown[];
	gtag?: (...args: unknown[]) => void;
	GA_MEASUREMENT_ID?: string;
}

declare module "cloudflare:workers" {
	export const DurableObject: typeof import("@cloudflare/workers-types/index.ts").CloudflareWorkersModule.DurableObject;
	export const env: {
		CONTACT_EMAIL: import("@cloudflare/workers-types/index.ts").SendEmail;
		CONTACT_RATE_LIMIT: import("@cloudflare/workers-types/index.ts").DurableObjectNamespace<
			import("./lib/contact-rate-limit").ContactRateLimit
		>;
	};
}
