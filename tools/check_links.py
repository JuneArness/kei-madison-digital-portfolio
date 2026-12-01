#!/usr/bin/env python3
"""
Kei Madison | tools/check_links.py
Checks every link in data.js and reports which ones work.
Built by SAP Development Solutions, LLC.

Run from the project folder:
    python tools/check_links.py

What it does:
  1. Reads data.js and finds every https:// link.
  2. Opens each one (like a browser would) and records the result.
  3. Prints a table and saves link-report.csv next to data.js.
It changes nothing on the website. Exit code 1 means at least one link is broken,
so you can also run it in GitHub Actions before publishing.

Some news and sports sites block automated checks (403 or 429). Those are listed
as "BLOCKED: check by hand", not as broken.
"""
import csv
import re
import sys
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data.js"
UA = "Mozilla/5.0 (link check by SAP Development Solutions)"
URL_RE = re.compile(r'https://[^\s"\'<>)]+')


def find_links(text):
    """Every unique https:// link in data.js, in the order they appear."""
    seen, links = set(), []
    for url in URL_RE.findall(text):
        if url not in seen:
            seen.add(url)
            links.append(url)
    return links


def check(url, timeout=15):
    """Return (status, http_code, final_url) for one link."""
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "text/html,*/*"})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            return "OK", resp.status, resp.geturl()
    except urllib.error.HTTPError as e:
        if e.code in (401, 403, 429, 999):
            return "BLOCKED: check by hand", e.code, url
        return "BROKEN", e.code, url
    except Exception as e:  # timeouts, DNS errors, refused connections
        return "UNREACHABLE", 0, f"{url} ({type(e).__name__})"


def main():
    if not DATA.exists():
        sys.exit(f"Can't find {DATA}. Run this from the project folder.")
    links = find_links(DATA.read_text(encoding="utf-8"))
    print(f"Checking {len(links)} links from data.js...\n")
    with ThreadPoolExecutor(max_workers=6) as pool:
        results = list(pool.map(check, links))

    width = max(len(s) for s, _, _ in results) if results else 10
    for url, (status, code, final) in zip(links, results):
        print(f"{status:<{width}}  {code or '---':>4}  {url}")

    out = ROOT / "link-report.csv"
    with out.open("w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow(["status", "http_code", "url", "final_url"])
        for url, (status, code, final) in zip(links, results):
            w.writerow([status, code, url, final])

    broken = [u for u, (s, _, _) in zip(links, results) if s in ("BROKEN", "UNREACHABLE")]
    print(f"\n{len(links) - len(broken)} OK or blocked, {len(broken)} broken. Report saved to {out.name}.")
    return 1 if broken else 0


if __name__ == "__main__":
    sys.exit(main())
