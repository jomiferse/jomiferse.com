import { readFile } from "node:fs/promises";

const site = new URL("https://www.jomiferse.com");
const { key } = JSON.parse(
	await readFile(new URL("./indexnow-key.json", import.meta.url), "utf8"),
);
const keyLocation = new URL(`/${key}.txt`, site).href;
const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const paths = args.filter((arg) => arg !== "--dry-run");

async function getText(url) {
	const response = await fetch(url, {
		signal: AbortSignal.timeout(30_000),
		cache: "no-store",
	});
	if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
	return response.text();
}

function siteUrl(value) {
	const url = new URL(value, site);
	if (url.origin !== site.origin || url.search || url.hash) {
		throw new Error(`Expected a canonical URL on ${site.origin}: ${value}`);
	}
	return url.href;
}

async function sitemapUrls(url, seen = new Set()) {
	url = siteUrl(url);
	if (seen.has(url)) throw new Error(`Circular sitemap: ${url}`);
	seen.add(url);
	const xml = await getText(url);
	const locations = [...xml.matchAll(/<loc>\s*([^<]+)\s*<\/loc>/g)].map(
		(match) => siteUrl(match[1].trim().replaceAll("&amp;", "&")),
	);
	if (/<sitemapindex[\s>]/.test(xml)) {
		const urls = [];
		for (const location of locations) {
			urls.push(...(await sitemapUrls(location, seen)));
		}
		return urls;
	}
	if (!/<urlset[\s>]/.test(xml) || !locations.length) {
		throw new Error(`Empty or invalid sitemap: ${url}`);
	}
	return locations;
}

try {
	const urlList = [
		...new Set(
			paths.length
				? paths.map(siteUrl)
				: await sitemapUrls(new URL("/sitemap-index.xml", site).href),
		),
	];
	if (dryRun) {
		process.stdout.write(
			`${JSON.stringify({ host: site.host, keyLocation, urlList }, null, 2)}\n`,
		);
	} else {
		if ((await getText(keyLocation)).trim() !== key) {
			throw new Error(
				"IndexNow verification file is not live yet. Deploy it first.",
			);
		}
		for (let offset = 0; offset < urlList.length; offset += 10_000) {
			const batch = urlList.slice(offset, offset + 10_000);
			const response = await fetch("https://api.indexnow.org/indexnow", {
				method: "POST",
				headers: { "Content-Type": "application/json; charset=utf-8" },
				body: JSON.stringify({
					host: site.host,
					key,
					keyLocation,
					urlList: batch,
				}),
				signal: AbortSignal.timeout(30_000),
			});
			if (![200, 202].includes(response.status)) {
				throw new Error(
					`IndexNow HTTP ${response.status}: ${await response.text()}`,
				);
			}
			process.stdout.write(
				`IndexNow: ${batch.length} URLs received (HTTP ${response.status}${response.status === 202 ? ", key validation pending" : ""}).\n`,
			);
		}
	}
} catch (error) {
	console.error(error.message);
	process.exitCode = 1;
}
