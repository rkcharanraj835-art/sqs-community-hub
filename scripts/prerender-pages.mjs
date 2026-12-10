import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import pageMetadata from "../src/data/pageMetadata.json" with { type: "json" };

const outputDirectory = join(process.cwd(), "dist");
const template = await readFile(join(outputDirectory, "index.html"), "utf8");
const siteUrl = "https://sqs-community-hub.vercel.app";

function escapeAttribute(value) {
  return value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
}

function setMeta(html, attribute, key, value) {
  const safeKey = escapeAttribute(key);
  const tag = `<meta ${attribute}="${safeKey}" content="${escapeAttribute(value)}" />`;
  const expression = new RegExp(`<meta\\s+${attribute}="${safeKey}"[^>]*>`);
  return expression.test(html)
    ? html.replace(expression, tag)
    : html.replace("</head>", `  ${tag}\n  </head>`);
}

for (const [route, metadata] of Object.entries(pageMetadata)) {
  if (route === "/") continue;

  const canonicalUrl = `${siteUrl}${route}`;
  let html = template.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeAttribute(metadata.title)}</title>`);
  html = setMeta(html, "name", "description", metadata.description);
  html = setMeta(html, "name", "robots", "index,follow");
  html = setMeta(html, "property", "og:type", "website");
  html = setMeta(html, "property", "og:site_name", "SQS Community Hub");
  html = setMeta(html, "property", "og:title", metadata.title);
  html = setMeta(html, "property", "og:description", metadata.description);
  html = setMeta(html, "property", "og:url", canonicalUrl);
  html = setMeta(html, "name", "twitter:card", "summary");
  html = setMeta(html, "name", "twitter:title", metadata.title);
  html = setMeta(html, "name", "twitter:description", metadata.description);
  html = html.replace(
    /<link\s+rel="canonical"[^>]*>/,
    `<link rel="canonical" href="${canonicalUrl}" />`,
  );

  const outputPath = join(outputDirectory, route.slice(1), "index.html");
  await mkdir(dirname(outputPath), { recursive: true });
  await writeFile(outputPath, html);
}

console.info(`Generated static SEO pages for ${Object.keys(pageMetadata).length - 1} public routes.`);
