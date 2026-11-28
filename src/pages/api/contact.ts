import type { APIRoute } from "astro";
import { env } from "cloudflare:workers";
import { getTranslations } from "@/i18n";
import {
	createContactHandler,
	createContactRateLimitIdentity,
	readContactEnvironment,
} from "@/lib/contact-handler";
import { createCloudflareContactTransport } from "@/lib/cloudflare-contact-transport";
import { getServicePages } from "@/lib/services";

export const prerender = false;

const locales = ["en", "es"] as const;
const allowedServices = new Set([
	"assessment",
	...locales.flatMap((locale) =>
		getServicePages(locale).map((service) => service.slug),
	),
]);
const reservationFor = (key: string) => env.CONTACT_RATE_LIMIT.getByName(key);

const handler = createContactHandler({
	allowedServices,
	getEnvironment: () =>
		readContactEnvironment({
			CONTACT_RATE_LIMIT_SECRET: process.env.CONTACT_RATE_LIMIT_SECRET,
			CONTACT_FROM: process.env.CONTACT_FROM,
			CONTACT_TO: process.env.CONTACT_TO,
		}),
	transport: createCloudflareContactTransport(env.CONTACT_EMAIL),
	rateLimiter: {
		acquire: (key, now) => reservationFor(key).acquire(now),
		recordFailure: (key, now, acquiredAt) =>
			reservationFor(key).recordFailure(now, acquiredAt),
	},
	getRateLimitIdentity: createContactRateLimitIdentity,
	getSelectionLabels: (input) => {
		const copy = getTranslations(input.locale).contactForm;
		const service =
			input.service === "assessment"
				? copy.assessmentLabel
				: getServicePages(input.locale).find(
						(candidate) => candidate.slug === input.service,
					)?.title;

		return {
			service: service ?? "-",
			scope: input.scope ? copy.scopes[input.scope] : "-",
		};
	},
	now: Date.now,
});

export const POST: APIRoute = async ({ request }) => handler(request);
