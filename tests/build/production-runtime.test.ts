import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import { test } from "node:test";

test("builds a Cloudflare Worker with a separate static asset directory", async () => {
	const configPath = new URL(
		"../../dist/server/wrangler.json",
		import.meta.url,
	);
	const config = JSON.parse(await readFile(configPath, "utf8"));
	assert.equal(config.name, "jomiferse-com");
	assert.ok(config.compatibility_flags.includes("nodejs_compat"));
	assert.equal(config.assets.binding, "ASSETS");
	assert.equal(config.assets.html_handling, "force-trailing-slash");
	await access(new URL(config.main, configPath));
	await access(new URL(`${config.assets.directory}/es/index.html`, configPath));
});
