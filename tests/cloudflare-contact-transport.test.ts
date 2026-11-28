import assert from "node:assert/strict";
import { test } from "node:test";

import { createCloudflareContactTransport } from "../src/lib/cloudflare-contact-transport.ts";

const message = {
	from: "Jomiferse <contact@forms.jomiferse.com>",
	to: "owner@example.com",
	replyTo: "visitor@example.com",
	subject: "Website enquiry (en)",
	text: "Contact form test",
};

test("sends a structured message with the visitor as Reply-To", async () => {
	const transport = createCloudflareContactTransport({
		async send(sent) {
			assert.deepEqual(sent, {
				...message,
				from: { name: "Jomiferse", email: "contact@forms.jomiferse.com" },
			});
			return { messageId: "test" };
		},
	});

	assert.equal(await transport.send(message), "sent");
});

test("reports a Cloudflare send failure", async () => {
	const transport = createCloudflareContactTransport({
		async send() {
			throw new Error("Unverified recipient");
		},
	});

	assert.equal(await transport.send(message), "failed");
});
