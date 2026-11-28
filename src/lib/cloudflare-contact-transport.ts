import type { SendEmail } from "@cloudflare/workers-types/index.ts";
import type { ContactEmailTransport } from "./contact-handler.ts";

export const createCloudflareContactTransport = (
	email: Pick<SendEmail, "send">,
): ContactEmailTransport => ({
	async send(message) {
		try {
			const namedSender = message.from.match(/^(.*?)\s*<([^<>]+)>$/);
			const from = namedSender
				? { name: namedSender[1].trim(), email: namedSender[2] }
				: message.from;
			await email.send({ ...message, from });
			return "sent";
		} catch {
			return "failed";
		}
	},
});
