import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { test } from "node:test";

function run(args: string[], setup = "") {
	return spawnSync(
		process.execPath,
		[
			"--import",
			`data:text/javascript,${encodeURIComponent(setup)}`,
			"scripts/indexnow.mjs",
			...args,
		],
		{ encoding: "utf8" },
	);
}

test("previews canonical URLs and deduplicates without network requests", () => {
	const result = run(
		["--dry-run", "/es/", "https://www.jomiferse.com/es/", "/en/"],
		'globalThis.fetch = () => { throw new Error("Unexpected network request"); };',
	);
	assert.equal(result.status, 0, result.stderr);
	assert.deepEqual(JSON.parse(result.stdout).urlList, [
		"https://www.jomiferse.com/es/",
		"https://www.jomiferse.com/en/",
	]);
});

test("rejects foreign hosts and noncanonical URL variants before submitting", () => {
	for (const url of [
		"https://example.com/",
		"http://www.jomiferse.com/es/",
		"/es/?q=a",
		"/es/#about",
	]) {
		const result = run(["--dry-run", url]);
		assert.equal(result.status, 1);
		assert.match(result.stderr, /Expected a canonical URL/);
	}
});

test("does not submit before the verification file is deployed", () => {
	const result = run(
		["/es/"],
		'globalThis.fetch = async () => new Response("not the key");',
	);
	assert.equal(result.status, 1);
	assert.match(result.stderr, /verification file is not live/);
});

test("follows sitemap indexes and submits verified URLs, accepting pending validation", () => {
	const result = run(
		[],
		`
		import { readFileSync } from 'node:fs';
		const { key } = JSON.parse(readFileSync('scripts/indexnow-key.json', 'utf8'));
		globalThis.fetch = async (url, options) => {
			if (String(url).endsWith('/sitemap-index.xml')) return new Response('<sitemapindex><sitemap><loc>https://www.jomiferse.com/sitemap-0.xml</loc></sitemap></sitemapindex>');
			if (String(url).endsWith('/sitemap-0.xml')) return new Response('<urlset><url><loc>https://www.jomiferse.com/es/</loc></url></urlset>');
			if (String(url).endsWith(key + '.txt')) return new Response(readFileSync('public/' + key + '.txt', 'utf8'));
			const body = JSON.parse(options.body);
			if (url !== 'https://api.indexnow.org/indexnow' || options.method !== 'POST' || body.key !== key || body.urlList.join() !== 'https://www.jomiferse.com/es/') throw new Error('Invalid submission');
			return new Response(null, { status: 202 });
		};
	`,
	);
	assert.equal(result.status, 0, result.stderr);
	assert.match(result.stdout, /1 URLs received.*202, key validation pending/);
});
