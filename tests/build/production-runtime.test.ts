import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

test("deploys the server function with Node 26", async () => {
	const config = JSON.parse(
		await readFile(
			new URL("../../.vercel/output/functions/_render.func/.vc-config.json", import.meta.url),
			"utf8",
		),
	);
	assert.equal(config.runtime, "nodejs26.x");
});
