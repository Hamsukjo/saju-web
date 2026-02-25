#!/usr/bin/env python3
"""
Lightweight recursive site mirroring utility for Next.js wrapper projects.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import posixpath
import re
import sys
import time
from collections import deque
from datetime import datetime, timezone
from pathlib import Path
from typing import Dict, Iterable, List, Optional, Set, Tuple
from urllib.parse import parse_qsl, urlencode, urljoin, urlparse, urlunparse

import requests
from bs4 import BeautifulSoup


PAGE_LINK_TAGS = {
    ("a", "href"),
    ("form", "action"),
}

ASSET_LINK_TAGS = {
    ("script", "src"),
    ("img", "src"),
    ("source", "src"),
    ("video", "src"),
    ("audio", "src"),
    ("link", "href"),
}

TEXT_EXTS = {
    ".html",
    ".htm",
}

ASSET_EXT_HINTS = {
    ".js",
    ".mjs",
    ".cjs",
    ".css",
    ".png",
    ".jpg",
    ".jpeg",
    ".gif",
    ".webp",
    ".svg",
    ".ico",
    ".woff",
    ".woff2",
    ".ttf",
    ".otf",
    ".map",
    ".json",
    ".txt",
    ".xml",
}


def parse_args() -> argparse.Namespace:
    p = argparse.ArgumentParser(description="Recursively mirror a website into mirror/pages + public assets.")
    p.add_argument("start_url", help="Start URL, e.g. https://example.com")
    p.add_argument("--output", default=".", help="Project directory output root")
    p.add_argument("--max-pages", type=int, default=2500)
    p.add_argument("--max-assets", type=int, default=15000)
    p.add_argument("--include-subdomains", action="store_true")
    p.add_argument("--delay", type=float, default=0.05)
    p.add_argument("--timeout", type=float, default=20.0)
    p.add_argument("--seed-url", action="append", default=[], help="Additional URL seed (repeatable)")
    return p.parse_args()


def normalize_pathname(pathname: str) -> str:
    if not pathname:
        return "/"
    path = re.sub(r"/{2,}", "/", pathname)
    if path != "/" and path.endswith("/"):
        path = path[:-1]
    return path or "/"


def canonical_query(raw_query: str) -> str:
    if not raw_query:
        return ""
    pairs = parse_qsl(raw_query, keep_blank_values=True)
    pairs.sort(key=lambda x: (x[0], x[1]))
    return urlencode(pairs, doseq=True)


def route_key_from_url(url: str) -> str:
    u = urlparse(url)
    path = normalize_pathname(u.path or "/")
    query = canonical_query(u.query)
    return f"{path}?{query}" if query else path


def strip_fragment(url: str) -> str:
    u = urlparse(url)
    return urlunparse((u.scheme, u.netloc, u.path, u.params, u.query, ""))


def host_matches(host: str, base_host: str, include_subdomains: bool) -> bool:
    host = (host or "").lower()
    base_host = (base_host or "").lower()
    if not host or not base_host:
        return False
    if host == base_host:
        return True
    return include_subdomains and host.endswith("." + base_host)


def is_http(url: str) -> bool:
    s = urlparse(url).scheme.lower()
    return s in ("http", "https")


def classify_as_page(url: str) -> bool:
    u = urlparse(url)
    path = u.path or "/"
    ext = Path(path).suffix.lower()
    if path.startswith("/_next/"):
        return False
    if ext in TEXT_EXTS:
        return True
    if ext in ASSET_EXT_HINTS:
        return False
    return ext == ""


def extract_links(html: str, base_url: str) -> Tuple[Set[str], Set[str]]:
    soup = BeautifulSoup(html, "html.parser")
    pages: Set[str] = set()
    assets: Set[str] = set()

    for tag, attr in PAGE_LINK_TAGS:
        for el in soup.find_all(tag):
            v = el.get(attr)
            if not v:
                continue
            full = strip_fragment(urljoin(base_url, v.strip()))
            pages.add(full)

    for tag, attr in ASSET_LINK_TAGS:
        for el in soup.find_all(tag):
            v = el.get(attr)
            if not v:
                continue
            full = strip_fragment(urljoin(base_url, v.strip()))
            assets.add(full)

            if tag in {"img", "source"}:
                srcset = el.get("srcset")
                if srcset:
                    for token in srcset.split(","):
                        part = token.strip().split(" ")[0].strip()
                        if part:
                            assets.add(strip_fragment(urljoin(base_url, part)))

    return pages, assets


def safe_asset_path(public_dir: Path, url: str) -> Path:
    u = urlparse(url)
    raw_path = u.path or "/"
    rel = raw_path.lstrip("/")
    if not rel:
        rel = "index"
    rel = posixpath.normpath(rel).replace("\\", "/")
    rel = rel.lstrip("/")
    if rel.startswith(".."):
        rel = rel.replace("..", "_")

    p = Path(rel)
    if u.query:
        suffix = "".join(p.suffixes)
        stem = p.name[: -len(suffix)] if suffix else p.name
        qhash = hashlib.sha1(u.query.encode("utf-8")).hexdigest()[:8]
        name = f"{stem}.q{qhash}{suffix}"
        p = p.with_name(name)

    return public_dir / p


def write_bytes(path: Path, data: bytes) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(data)


def main() -> int:
    args = parse_args()
    out_root = Path(args.output).resolve()
    mirror_dir = out_root / "mirror"
    pages_dir = mirror_dir / "pages"
    public_dir = out_root / "public"
    routes_txt = mirror_dir / "routes.txt"
    manifest_json = mirror_dir / "manifest.json"

    pages_dir.mkdir(parents=True, exist_ok=True)
    public_dir.mkdir(parents=True, exist_ok=True)

    session = requests.Session()
    session.headers.update(
        {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
            "(KHTML, like Gecko) Chrome/123.0.0.0 Safari/537.36",
            "Accept-Language": "ko-KR,ko;q=0.9,en-US;q=0.8,en;q=0.7",
        }
    )

    start_url = strip_fragment(args.start_url)
    start = urlparse(start_url)
    if not is_http(start_url) or not start.netloc:
        print(f"[error] invalid start URL: {start_url}", file=sys.stderr)
        return 1

    base_host = start.hostname or ""
    page_queue: deque[str] = deque([start_url, *args.seed_url])
    asset_queue: deque[str] = deque()

    seen_pages_url: Set[str] = set()
    seen_page_keys: Set[str] = set()
    seen_assets_url: Set[str] = set()

    page_entries: List[Dict[str, str]] = []
    route_keys: List[str] = []

    page_index = 0
    asset_count = 0

    while page_queue and len(page_entries) < args.max_pages:
        url = page_queue.popleft()
        if url in seen_pages_url:
            continue
        seen_pages_url.add(url)

        pu = urlparse(url)
        if not host_matches(pu.hostname or "", base_host, args.include_subdomains):
            continue
        if not is_http(url):
            continue
        if not classify_as_page(url):
            if url not in seen_assets_url:
                asset_queue.append(url)
            continue

        try:
            r = session.get(url, timeout=args.timeout, allow_redirects=True)
        except Exception as e:
            print(f"[warn] page fetch fail {url}: {e}")
            continue

        final_url = strip_fragment(r.url)
        final_u = urlparse(final_url)
        if not host_matches(final_u.hostname or "", base_host, args.include_subdomains):
            continue

        ctype = (r.headers.get("content-type") or "").lower()
        if "text/html" not in ctype and "<html" not in r.text[:500].lower():
            if final_url not in seen_assets_url:
                asset_queue.append(final_url)
            continue

        html = r.text
        page_key = route_key_from_url(final_url)
        if page_key in seen_page_keys:
            continue
        seen_page_keys.add(page_key)
        route_keys.append(page_key)

        page_index += 1
        file_name = f"{page_index:05d}.html"
        write_bytes(pages_dir / file_name, html.encode("utf-8", errors="replace"))

        soup = BeautifulSoup(html, "html.parser")
        title = soup.title.get_text(strip=True) if soup.title else ""

        page_entries.append(
            {
                "key": page_key,
                "source_url": final_url,
                "file": file_name,
                "title": title,
            }
        )

        next_pages, next_assets = extract_links(html, final_url)

        for p in next_pages:
            pu2 = urlparse(p)
            if not is_http(p):
                continue
            if not host_matches(pu2.hostname or "", base_host, args.include_subdomains):
                continue
            if classify_as_page(p):
                if p not in seen_pages_url:
                    page_queue.append(p)
            else:
                if p not in seen_assets_url:
                    asset_queue.append(p)

        for a in next_assets:
            au = urlparse(a)
            if not is_http(a):
                continue
            if not host_matches(au.hostname or "", base_host, args.include_subdomains):
                continue
            if a not in seen_assets_url:
                asset_queue.append(a)

        if args.delay > 0:
            time.sleep(args.delay)

    while asset_queue and asset_count < args.max_assets:
        aurl = asset_queue.popleft()
        if aurl in seen_assets_url:
            continue
        seen_assets_url.add(aurl)

        au = urlparse(aurl)
        if not is_http(aurl):
            continue
        if not host_matches(au.hostname or "", base_host, args.include_subdomains):
            continue

        try:
            r = session.get(aurl, timeout=args.timeout, allow_redirects=True)
            if r.status_code >= 400:
                continue
            final_asset_url = strip_fragment(r.url)
            apath = safe_asset_path(public_dir, final_asset_url)
            write_bytes(apath, r.content)
            asset_count += 1
        except Exception as e:
            print(f"[warn] asset fetch fail {aurl}: {e}")
            continue

        if args.delay > 0:
            time.sleep(args.delay / 2)

    routes_txt.write_text("\n".join(route_keys) + ("\n" if route_keys else ""), encoding="utf-8")

    manifest = {
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "startUrl": start_url,
        "baseHost": base_host,
        "pages": page_entries,
    }
    manifest_json.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")

    print(f"[done] pages={len(page_entries)} assets={asset_count}")
    print(f"[done] manifest={manifest_json}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
