import fs from "node:fs/promises";
import path from "node:path";

export type ManifestPage = {
  key: string;
  source_url: string;
  file: string;
  title: string;
};

type MirrorManifest = {
  generatedAt: string;
  startUrl: string;
  baseHost: string;
  pages: ManifestPage[];
};

let manifestPromise: Promise<MirrorManifest> | null = null;
let pageMapPromise: Promise<Map<string, ManifestPage>> | null = null;

function normalizePathname(pathname: string): string {
  if (!pathname) {
    return "/";
  }

  const collapsed = pathname.replace(/\/{2,}/g, "/");
  if (collapsed === "/") {
    return "/";
  }

  return collapsed.endsWith("/") ? collapsed.slice(0, -1) : collapsed;
}

function canonicalQueryString(searchParams: URLSearchParams): string {
  const entries: Array<[string, string]> = [];
  searchParams.forEach((value, key) => {
    entries.push([key, value]);
  });
  entries.sort((a, b) => {
    if (a[0] !== b[0]) {
      return a[0].localeCompare(b[0]);
    }
    return a[1].localeCompare(b[1]);
  });
  return new URLSearchParams(entries).toString();
}

function routeKey(pathname: string, searchParams: URLSearchParams): string {
  const cleanPath = normalizePathname(pathname);
  const query = canonicalQueryString(searchParams);
  if (!query) {
    return cleanPath;
  }
  return `${cleanPath}?${query}`;
}

async function loadManifest(): Promise<MirrorManifest> {
  if (!manifestPromise) {
    const manifestPath = path.join(process.cwd(), "mirror", "manifest.json");
    manifestPromise = fs
      .readFile(manifestPath, "utf-8")
      .then((content) => JSON.parse(content) as MirrorManifest);
  }
  return manifestPromise;
}

async function loadPageMap(): Promise<Map<string, ManifestPage>> {
  if (!pageMapPromise) {
    pageMapPromise = loadManifest().then((manifest) => {
      const map = new Map<string, ManifestPage>();
      for (const page of manifest.pages) {
        map.set(page.key, page);
      }
      return map;
    });
  }
  return pageMapPromise;
}

export async function resolveMirroredPage(pathname: string, searchParams: URLSearchParams): Promise<ManifestPage | null> {
  const pageMap = await loadPageMap();
  const withQuery = routeKey(pathname, searchParams);
  const cleanPath = normalizePathname(pathname);
  return pageMap.get(withQuery) ?? pageMap.get(cleanPath) ?? null;
}

export async function readMirroredPageHtml(page: ManifestPage): Promise<string> {
  const pagePath = path.join(process.cwd(), "mirror", "pages", page.file);
  return fs.readFile(pagePath, "utf-8");
}
