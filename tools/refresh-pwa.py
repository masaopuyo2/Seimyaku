"""Update or verify the service worker precache for a GitHub Pages release."""

import argparse
import base64
import hashlib
import json
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
WORKER = ROOT / "sw.js"
PRECACHE_FILES = (
    "index.html",
    "manifest.webmanifest",
    "icons/icon-192.png",
    "icons/icon-512.png",
)
BEGIN_MARKER = "// BEGIN GENERATED PRECACHE\n"
END_MARKER = "// END GENERATED PRECACHE\n"


def asset_integrity():
    integrities = {}
    for name in PRECACHE_FILES:
        digest = hashlib.sha256((ROOT / name).read_bytes()).digest()
        integrities[f"./{name}"] = "sha256-" + base64.b64encode(digest).decode("ascii")
    return json.dumps(integrities, indent=2)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Verify the precache without writing files.")
    args = parser.parse_args()

    worker = WORKER.read_text(encoding="utf-8")
    if worker.count(BEGIN_MARKER) != 1 or worker.count(END_MARKER) != 1:
        parser.exit(1, "Expected one generated precache block in sw.js.\n")

    before, _, previous_block = worker.partition(BEGIN_MARKER)
    _, end_marker, after = previous_block.partition(END_MARKER)
    if not end_marker:
        parser.exit(1, "The generated precache block in sw.js is incomplete.\n")

    assets = asset_integrity()
    release = hashlib.sha256((before + assets + after).encode("utf-8")).hexdigest()[:20]
    block = f'const RELEASE = "{release}";\nconst ASSET_INTEGRITY = {assets};\n'
    updated = before + BEGIN_MARKER + block + END_MARKER + after

    if updated != worker:
        if args.check:
            parser.exit(1, "The precache is stale. Run python3 tools/refresh-pwa.py before publishing.\n")
        WORKER.write_bytes(updated.encode("utf-8"))

    print(f"PWA release {release}")


if __name__ == "__main__":
    main()
