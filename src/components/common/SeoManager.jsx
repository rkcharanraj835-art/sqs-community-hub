import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import pageMetadata from "../../data/pageMetadata.json";

const SITE_URL = "https://sqs-community-hub.vercel.app";
const DEFAULT_DESCRIPTION =
  "Square Squad (SQS) is a Mech Arena gaming community. Explore our clans, events, creators, rewards, and community resources.";

function setMeta(selector, attribute, value) {
  let element = document.head.querySelector(selector);

  if (!element) {
    element = document.createElement("meta");
    const [, key, keyValue] = selector.match(/\[(name|property)="([^"]+)"\]/);
    element.setAttribute(key, keyValue);
    document.head.append(element);
  }

  element.setAttribute(attribute, value);
}

function SeoManager() {
  const { pathname } = useLocation();

  useEffect(() => {
    const path = pathname === "/" ? "/" : pathname.replace(/\/$/, "");
    const metadata = pageMetadata[path] ?? {
      title: "Page Not Found | SQS Community Hub",
      description: DEFAULT_DESCRIPTION,
    };
    const privatePaths = ["/admin", "/admin/dashboard", "/profile", "/feed", "/dashboard"];
    const isIndexable = Object.hasOwn(pageMetadata, path) && !privatePaths.includes(path);
    const canonicalUrl = `${SITE_URL}${path}`;

    document.title = metadata.title;
    setMeta('meta[name="description"]', "content", metadata.description);
    setMeta('meta[name="robots"]', "content", isIndexable ? "index,follow" : "noindex,nofollow");
    setMeta('meta[property="og:type"]', "content", "website");
    setMeta('meta[property="og:site_name"]', "content", "SQS Community Hub");
    setMeta('meta[property="og:title"]', "content", metadata.title);
    setMeta('meta[property="og:description"]', "content", metadata.description);
    setMeta('meta[property="og:url"]', "content", canonicalUrl);
    setMeta('meta[name="twitter:card"]', "content", "summary");
    setMeta('meta[name="twitter:title"]', "content", metadata.title);
    setMeta('meta[name="twitter:description"]', "content", metadata.description);

    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.append(canonical);
    }
    canonical.href = canonicalUrl;
  }, [pathname]);

  return null;
}

export default SeoManager;
