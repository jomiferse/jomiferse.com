import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

const readDeploymentFile = (name: string) =>
	readFile(new URL(`../public/${name}`, import.meta.url), "utf8");

const readRedirects = async () =>
	new Map(
		(await readDeploymentFile("_redirects"))
			.trim()
			.split("\n")
			.map((line) => {
				const [source, destination, status] = line.trim().split(/\s+/);
				return [source, { source, destination, permanent: status === "308" }];
			}),
	);

const readHeaders = async (path: string) => {
	const block = (await readDeploymentFile("_headers"))
		.trim()
		.split(/\n\s*\n/)
		.map((rule) => rule.split("\n"))
		.find(([pattern]) => pattern === path);
	assert.ok(block, `missing headers for ${path}`);
	return new Map(
		block.slice(1).map((line) => {
			const separator = line.indexOf(":");
			return [
				line.slice(0, separator).trim().toLowerCase(),
				line.slice(separator + 1).trim(),
			];
		}),
	);
};

const parseRobotsGroups = (robots: string) =>
	robots
		.trim()
		.split(/\n\s*\n/)
		.map((block) => block.split("\n").map((line) => line.trim()))
		.filter((lines) => lines.some((line) => line.startsWith("User-agent:")));

test("redirects both global contact aliases before framework routing", async () => {
	const redirects = await readRedirects();

	for (const source of ["/contact", "/contact/"]) {
		assert.deepEqual(redirects.get(source), {
			source,
			destination: "/es/contact/",
			permanent: true,
		});
	}
});

test("redirects every legacy path variant before trailing-slash normalization", async () => {
	const redirects = await readRedirects();
	const expectedRedirects = [
		["/en/services/business-website", "/en/services/wordpress-web-design/"],
		["/en/services/custom-web-application", "/en/services/custom-software/"],
		["/en/services/automation-workflows", "/en/services/process-automation/"],
		[
			"/en/services/maintenance-support",
			"/en/services/maintenance-and-technical-support/",
		],
		["/es/services/business-website", "/es/services/diseno-web-wordpress/"],
		["/es/services/custom-web-application", "/es/services/software-a-medida/"],
		[
			"/es/services/automation-workflows",
			"/es/services/automatizacion-de-procesos/",
		],
		["/es/services/api-integrations", "/es/services/integraciones-api/"],
		[
			"/es/services/maintenance-support",
			"/es/services/mantenimiento-y-soporte-tecnico/",
		],
		[
			"/en/blog/cuando-deberia-una-empresa-migrar-un-backend-legacy-a-java-spring-boot",
			"/en/blog/when-should-a-company-migrate-a-legacy-backend-to-java-spring-boot/",
		],
		["/es/blog/building-cv-studio", "/es/blog/creando-cv-studio/"],
		["/es/desarrollador-freelance-espana", "/es/diseno-web-granada/"],
		["/en/freelance-developer-spain", "/en/web-design-granada/"],
		["/es/experience", "/es/about/"],
		["/en/experience", "/en/about/"],
	] as const;

	for (const [source, destination] of expectedRedirects) {
		for (const variant of [source, `${source}/`]) {
			assert.deepEqual(
				redirects.get(variant),
				{ source: variant, destination, permanent: true },
				`${variant} must redirect directly to ${destination}`,
			);
		}
	}
});

test("repeats private route disallows in every named AI crawler group", async () => {
	const robots = await readFile(
		new URL("../public/robots.txt", import.meta.url),
		"utf8",
	);
	const namedGroups = parseRobotsGroups(robots).filter(
		(lines) => !lines.includes("User-agent: *"),
	);

	assert.ok(namedGroups.length > 0);
	for (const group of namedGroups) {
		assert.ok(group.includes("Disallow: /api/"), group[0]);
		assert.ok(group.includes("Disallow: /drafts/"), group[0]);
	}
});

test("configures static-site security headers", async () => {
	const headers = await readHeaders("/*");

	assert.equal(headers.get("x-content-type-options"), "nosniff");
	assert.equal(headers.get("x-frame-options"), "DENY");
	assert.equal(
		headers.get("referrer-policy"),
		"strict-origin-when-cross-origin",
	);
	assert.match(headers.get("permissions-policy") ?? "", /camera=\(\)/);
	assert.match(headers.get("permissions-policy") ?? "", /microphone=\(\)/);
	assert.match(
		headers.get("content-security-policy") ?? "",
		/default-src 'self'/,
	);
	assert.match(
		headers.get("content-security-policy") ?? "",
		/object-src 'none'/,
	);
	assert.match(
		headers.get("content-security-policy") ?? "",
		/frame-ancestors 'none'/,
	);
	assert.equal(headers.get("strict-transport-security"), "max-age=63072000");
	assert.doesNotMatch(
		headers.get("strict-transport-security") ?? "",
		/includeSubDomains/i,
	);
});

test("caches fingerprinted Astro assets immutably", async () => {
	const headers = await readHeaders("/_astro/*");
	assert.equal(
		headers.get("cache-control"),
		"public, max-age=31536000, immutable",
	);
});
