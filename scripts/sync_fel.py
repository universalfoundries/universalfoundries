#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Copy a reviewed uf-xray revision into the deployable static site."""

import argparse
import subprocess
from pathlib import Path

DEST = Path(__file__).resolve().parents[1] / "site/fel"
LAB = ("index.html", "lab.css", "mark.svg", "lab.mjs", "model.json", "optics.mjs",
       "picture.mjs", "worker.mjs")
PAGES = ("tour/index.html", "tour/style.css", "beamline/index.html", "beamline/sims.html")
ASSETS = {"beamline/src/": {".js", ".mjs"}, "tour/js/": {".js"}, "tour/data/": {".json", ".png"}}


def snapshot(repo: Path, ref: str) -> dict[str, bytes]:
    def git(*args: str) -> bytes:
        return subprocess.check_output(["git", "-C", str(repo), *args])

    rev = git("rev-parse", "--verify", "--end-of-options", ref + "^{commit}").decode().strip()
    files = {name: "demo/" + name for name in LAB}
    files.update({name: name for name in PAGES})
    files.update({"license.txt": "LICENSE", "notice.txt": "NOTICE"})
    for folder, types in ASSETS.items():
        for name in git("ls-tree", "-r", "--name-only", rev, "--", folder).decode().splitlines():
            if Path(name).suffix in types:
                files[name] = name

    data = {}
    for path, source in files.items():
        content = git("show", f"{rev}:{source}")
        # The lab lives at /fel/ on the website, one level above the other
        # experiences. Keep navigation relative for local and Pages previews.
        if path in ("index.html", "lab.mjs"):
            content = (content.replace(b"../tour/", b"./tour/").replace(b"../beamline/", b"./beamline/")
                       .replace(b"../LICENSE", b"./license.txt").replace(b"../NOTICE", b"./notice.txt"))
        if path.endswith(".html"):
            content = content.replace(b"../demo/", b"../")
            content = content.replace(b"../LICENSE", b"../license.txt").replace(b"../NOTICE", b"../notice.txt")
        data[path] = content
    data["source.txt"] = f"https://github.com/universalfoundries/uf-xray/tree/{rev}\n".encode()
    return data


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("repo", type=Path, help="Path to the uf-xray repository")
    parser.add_argument("ref", help="Reviewed commit in uf-xray")
    parser.add_argument("--check", action="store_true", help="Compare without writing")
    args = parser.parse_args()
    data = snapshot(args.repo, args.ref)
    previous = {str(p.relative_to(DEST)): p.read_bytes() for p in DEST.rglob("*") if p.is_file()}
    stale = sorted(previous.keys() - data.keys())
    if stale:
        raise SystemExit(f"Review files absent from the new snapshot before syncing: {stale}")
    changed = [name for name in data if data[name] != previous.get(name)]
    if args.check and changed:
        raise SystemExit(f"Snapshot differs: {changed}")
    for name in changed:
        path = DEST / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(data[name])
    print(f"{len(data)} public files, {len(changed)} changed. {data['source.txt'].decode().strip()}")


if __name__ == "__main__":
    main()
