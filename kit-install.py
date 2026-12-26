#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Poly kit installer: put the starter folder `Poly Helper/` into Documents, safely. Python 3 standard library only.

    python3 kit-install.py --from <zip|url> [--sha256 <hex>] [--dest <folder>] [--adopt]   install or update
    python3 kit-install.py --doctor [--dest <folder>]                             check what is installed
    python3 kit-install.py --uninstall [--dest <folder>]                          remove only what the kit put there

Why it exists (the lessons of the cold critique of the Collins kit installer, 24.10.2026, tracker item Z-268):
  1. OUR FILES ONLY. Everything the kit writes sits under one unique top folder (`Poly Helper/`; an older install: `Poly-A1/`) and is listed, with its
     SHA-256, in `<dest>/.poly-a1-manifest.json`. An update or an uninstall touches a file only while its hash still
     matches the manifest: a file the person changed is kept and named. Folders go only when empty.
  2. A CONFLICT STOPS. The destination already exists and has no manifest (somebody's own folder), or the kit would
     overwrite a file the manifest does not list: nothing is written, exit 3, the clashing paths are named.
  3. A CHECKED ARCHIVE. `--from` needs a SHA-256: `--sha256`, or a `SHA256SUMS` file beside the zip (the build writes it,
     site/kit-sums.py). Without one, or on a mismatch, the installer refuses before reading a single entry (exit 4).
     Entries with `..`, absolute paths or a second top folder are refused too.
  4. ATOMIC WRITES. Every file and the manifest are written to a temporary name in the same folder and renamed over the
     target (os.replace); a draft manifest ("pending") goes FIRST and the final one last, so an interrupted install can be repeated or uninstalled.
  5. --doctor reads settings.json of Claude Code but NEVER writes it: a settings file that is not valid JSON is reported
     with its path. (Nothing in this installer edits settings.json at all.)

  6. --adopt (council 24.11.2026, the one-line installers): a Poly kit unpacked BY HAND earlier (no manifest, but its own
     `Poly-A2/poly.py` is there) is taken over instead of refused: the files the new archive has are counted as Poly's as
     they are now, the ones that will change are copied first to `<dest>/.poly-before-update/`, then the usual update runs.
     Everything else in the folder stays the person's. A folder that is not a Poly kit is still refused (exit 3).

Exit codes: 0 ok, 1 doctor found a problem, 2 usage, 3 conflict, 4 archive refused / not downloadable,
5 installed but the self-check named a problem.
"""
import argparse
import hashlib
import json
import os
import shutil
import sys
import tempfile
import urllib.request
import zipfile

# The kit's folder is "Poly Helper" (owner 26.11.2026); a kit put in place before that lives in "Poly-A1" and keeps working
# there (never renamed: the person's AI project points at it). An archive holds "Poly Helper/" (start.zip; a one-file bridge
# "Poly-A1/Poly-A2/poly.py" may ride beside it for the phrase of an older app) or "Poly-A1/" alone (update.zip, read also by
# the kits already out there).
TOP = "Poly Helper"
TOP_OLD = "Poly-A1"
TOPS = (TOP, TOP_OLD)
MANIFEST = ".poly-a1-manifest.json"


def sha256_file(path):
    h = hashlib.sha256()
    with open(path, "rb") as fh:
        for chunk in iter(lambda: fh.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def default_dest():
    """Documents/Poly Helper; an older Documents/Poly-A1 that is our install (its manifest is there) when there is no Poly Helper."""
    if os.environ.get("POLY_A1_HOME"):
        return os.environ["POLY_A1_HOME"]
    docs = os.path.join(os.path.expanduser("~"), "Documents")
    new, old = os.path.join(docs, TOP), os.path.join(docs, TOP_OLD)
    if not os.path.exists(new) and os.path.isfile(os.path.join(old, MANIFEST)):
        return old
    return new


def write_atomic(path, data):
    """Write bytes next to the target, flush to disk, then rename over it."""
    folder = os.path.dirname(path)
    os.makedirs(folder, exist_ok=True)
    fd, tmp = tempfile.mkstemp(prefix=".poly-tmp-", dir=folder)
    try:
        with os.fdopen(fd, "wb") as fh:
            fh.write(data)
            fh.flush()
            os.fsync(fh.fileno())
        os.replace(tmp, path)
    except BaseException:
        if os.path.exists(tmp):
            os.unlink(tmp)
        raise


def safe_key(k):
    """A manifest key must stay inside the install folder: no absolute path, no `..`."""
    parts = k.replace("\\", "/").split("/")
    return bool(k) and not k.startswith(("/", "\\")) and ":" not in parts[0] and ".." not in parts and "" not in parts


def load_manifest(dest):
    """None when there is no manifest; raises ValueError when it exists but cannot be trusted.
    Keys that would leave the folder are dropped. A draft manifest (written before the files, see install) carries
    `pending`: a pending file counts as ours only if it is on disk with exactly the pending hash."""
    path = os.path.join(dest, MANIFEST)
    if not os.path.exists(path):
        return None
    try:
        with open(path, encoding="utf-8") as fh:
            data = json.load(fh)
        files, pending = data["files"], data.get("pending", {})
        for m in (files, pending):
            if not isinstance(m, dict) or not all(isinstance(k, str) and isinstance(v, str) for k, v in m.items()):
                raise ValueError("files must map names to hashes")
        data["files"] = {k: v for k, v in files.items() if safe_key(k)}
        for k, v in pending.items():
            t = os.path.join(dest, k)
            if safe_key(k) and os.path.isfile(t) and sha256_file(t) == v:
                data["files"][k] = v
        data.pop("pending", None)
        return data
    except (OSError, ValueError, KeyError) as err:
        raise ValueError("%s is not a valid manifest (%s)" % (path, err))


def drop_leftover_tmp(dest):
    """`.poly-tmp-*` files are ours (write_atomic); a killed process can leave one behind."""
    for root, _dirs, names in os.walk(dest):
        for n in names:
            if n.startswith(".poly-tmp-"):
                os.unlink(os.path.join(root, n))


# ---- the archive -------------------------------------------------------------------------------------------------

def _req(url):
    """Cloudflare refuses the default Python-urllib agent (403, live pass 25.11.2026): name ourselves like poly.py does."""
    return urllib.request.Request(url, headers={"User-Agent": "poly-kit"})


def fetch(src, workdir):
    """A local zip stays where it is; a URL is downloaded into workdir. Returns the local path."""
    if src.startswith(("http://", "https://")):
        out = os.path.join(workdir, "kit.zip")
        try:
            with urllib.request.urlopen(_req(src), timeout=60) as resp, open(out, "wb") as fh:
                shutil.copyfileobj(resp, fh)
        except Exception as err:  # noqa: BLE001 - any network failure is one message
            raise RuntimeError("cannot download %s (%s)" % (src, err))
        return out
    if not os.path.isfile(src):
        raise RuntimeError("no such file: %s" % src)
    return src


def expected_hash(src, explicit):
    """The SHA-256 the archive must have: --sha256, else the line for it in a SHA256SUMS beside it."""
    if explicit:
        h = explicit.strip().lower()
        if len(h) != 64 or any(c not in "0123456789abcdef" for c in h):
            raise RuntimeError("--sha256 is not 64 hex digits")
        return h
    if src.startswith(("http://", "https://")):
        base, _, name = src.rpartition("/")
        names = [name]
        try:
            with urllib.request.urlopen(_req(base + "/SHA256SUMS"), timeout=30) as resp:
                text = resp.read().decode("utf-8", "replace")
        except Exception:  # noqa: BLE001 - the starters keep one SHA256SUMS a level up (`en/start.zip`)
            up, _, folder = base.rpartition("/")
            names = [folder + "/" + name]
            try:
                with urllib.request.urlopen(_req(up + "/SHA256SUMS"), timeout=30) as resp:
                    text = resp.read().decode("utf-8", "replace")
            except Exception as err:  # noqa: BLE001
                raise RuntimeError("no --sha256 given and %s/SHA256SUMS cannot be read (%s)" % (base, err))
    else:
        path = os.path.abspath(src)
        text, names = None, []
        for up in (1, 2):                       # beside the zip, or one folder up (site/SHA256SUMS lists en/start.zip)
            folder = os.path.dirname(path) if up == 1 else os.path.dirname(os.path.dirname(path))
            sums = os.path.join(folder, "SHA256SUMS")
            if os.path.isfile(sums):
                with open(sums, encoding="utf-8") as fh:
                    text = fh.read()
                names = [os.path.relpath(path, folder).replace(os.sep, "/")]
                break
        if text is None:
            raise RuntimeError("no --sha256 given and no SHA256SUMS beside %s" % src)
    name = names[0]
    for line in text.splitlines():
        parts = line.split(None, 1)
        if len(parts) == 2 and parts[1].strip().lstrip("*") in (name, "./" + name):
            return parts[0].lower()
    raise RuntimeError("SHA256SUMS has no line for %s" % name)


def read_archive(zpath):
    """{relative path inside the top folder: bytes}. Refuses unsafe names and any top folder but Poly Helper/ or Poly-A1/;
    with both, Poly Helper/ is the kit (Poly-A1/ beside it is only the bridge of start.zip)."""
    tops = {}
    with zipfile.ZipFile(zpath) as z:
        for info in z.infolist():
            name = info.filename.replace("\\", "/")
            parts = [p for p in name.split("/") if p not in ("", ".")]
            if name.startswith("/") or (parts and ":" in parts[0]) or ".." in parts:
                raise RuntimeError("unsafe name in the archive: %r" % info.filename)
            if not parts or parts[0] in ("__MACOSX",):
                continue
            if parts[0] not in TOPS:
                raise RuntimeError("the archive must hold one top folder %s/, found %r" % (TOP, parts[0]))
            if info.is_dir() or len(parts) == 1:
                continue
            tops.setdefault(parts[0], {})["/".join(parts[1:])] = z.read(info)
    files = tops.get(TOP) or tops.get(TOP_OLD) or {}
    if not files:
        raise RuntimeError("the archive holds no files under %s/" % TOP)
    return files


# ---- install / uninstall / doctor -------------------------------------------------------------------------------

ADOPT_BACKUP = ".poly-before-update"


def adopt(dest, new):
    """A hand-unpacked kit (no manifest, its own Poly-A2/poly.py): the archive's files that are there become Poly's as they
    are now; the ones the new archive changes are copied to <dest>/.poly-before-update/ first. True when adopted."""
    if os.path.exists(os.path.join(dest, MANIFEST)) or not os.path.isfile(os.path.join(dest, "Poly-A2", "poly.py")):
        return False
    have = {}
    for rel, data in new.items():
        target = os.path.join(dest, rel)
        if not os.path.isfile(target):
            continue
        digest = sha256_file(target)
        have[rel] = digest
        if digest != hashlib.sha256(data).hexdigest():
            backup = os.path.join(dest, ADOPT_BACKUP, rel)
            os.makedirs(os.path.dirname(backup), exist_ok=True)
            shutil.copyfile(target, backup)
    write_atomic(os.path.join(dest, MANIFEST), (json.dumps({"kit": TOP, "files": have}, indent=1, sort_keys=True)
                                                + "\n").encode("utf-8"))
    print("Taken over the Poly folder unpacked by hand: %d files counted as Poly's%s." % (
        len(have), "; the old copies of the changed ones are in " + ADOPT_BACKUP if os.path.isdir(os.path.join(dest, ADOPT_BACKUP)) else ""))
    return True


def install(src, sha, dest, take_over=False):
    with tempfile.TemporaryDirectory(prefix="poly-install-") as work:
        try:
            zpath = fetch(src, work)
            want = expected_hash(src, sha)
            got = sha256_file(zpath)
        except RuntimeError as err:
            print("REFUSED: %s" % err)
            return 4
        if got != want:
            print("REFUSED: the archive's SHA-256 is %s, expected %s. Nothing was installed." % (got, want))
            return 4
        try:
            new = read_archive(zpath)
        except (RuntimeError, zipfile.BadZipFile) as err:
            print("REFUSED: %s" % err)
            return 4

    if take_over and os.path.isdir(dest):
        adopt(dest, new)
    try:
        old = load_manifest(dest)
    except ValueError as err:
        print("STOP: %s. Nothing was changed." % err)
        return 3
    if old is None and os.path.exists(dest) and os.listdir(dest):
        print("STOP: %s already exists and is not a Poly install (no %s). It is not touched; install into "
              "another folder with --dest." % (dest, MANIFEST))
        return 3
    old_files = (old or {}).get("files", {})
    clashes = [r for r in new if r not in old_files and os.path.lexists(os.path.join(dest, r))]
    if clashes:
        print("STOP: these files exist and are not ours; nothing was written:")
        for r in sorted(clashes)[:20]:
            print("  " + os.path.join(dest, r))
        return 3

    if old is not None:
        drop_leftover_tmp(dest)
    # The draft manifest goes FIRST: what will be written, so a killed install can be repeated or uninstalled.
    planned = {}
    for rel, data in new.items():
        target, digest = os.path.join(dest, rel), hashlib.sha256(data).hexdigest()
        if rel not in old_files and not os.path.lexists(target):
            planned[rel] = digest
        elif rel in old_files and os.path.isfile(target) and sha256_file(target) == old_files[rel] and digest != old_files[rel]:
            planned[rel] = digest
    if planned:
        write_atomic(os.path.join(dest, MANIFEST), (json.dumps({"kit": TOP, "files": old_files, "pending": planned},
                                                                  indent=1, sort_keys=True) + "\n").encode("utf-8"))
    kept, written = [], 0
    files = {}
    for rel, data in sorted(new.items()):
        target = os.path.join(dest, rel)
        digest = hashlib.sha256(data).hexdigest()
        if rel in old_files and os.path.exists(target) and sha256_file(target) != old_files[rel]:
            kept.append(rel)                    # the person edited it: theirs stays, the manifest keeps the old hash
            files[rel] = old_files[rel]
            continue
        if not (os.path.exists(target) and sha256_file(target) == digest):
            write_atomic(target, data)
            written += 1
        files[rel] = digest
    removed = 0
    for rel, h in old_files.items():            # in the old kit, not in the new one
        if rel in new:
            continue
        target = os.path.join(dest, rel)
        if not os.path.exists(target):
            continue
        if sha256_file(target) == h:
            os.unlink(target)
            removed += 1
        else:
            kept.append(rel)
            files[rel] = h
    prune_empty(dest)
    write_atomic(os.path.join(dest, MANIFEST), (json.dumps({"kit": TOP, "files": files}, indent=1, sort_keys=True)
                                                + "\n").encode("utf-8"))
    print("Installed into %s: %d written, %d removed, %d of yours kept." % (dest, written, removed, len(kept)))
    for rel in kept:
        print("  kept (you changed it): " + rel)
    # Self-check after the install. The files are already in place, but a failed check is a non-zero exit (5),
    # so a script that runs the installer sees it (Z-812).
    print("Checking the install:")
    if doctor(dest) != 0:
        print("The install is done, but the check above found a problem. Fix it and run: python3 kit-install.py --doctor")
        return 5
    return 0


def prune_empty(dest):
    for root, _dirs, _files in os.walk(dest, topdown=False):
        if root != dest and not os.listdir(root):
            os.rmdir(root)


def uninstall(dest):
    try:
        man = load_manifest(dest)
    except ValueError as err:
        print("STOP: %s. Nothing was removed." % err)
        return 3
    if man is None:
        print("Nothing to remove: %s has no %s, so nothing there is ours." % (dest, MANIFEST))
        return 0 if not os.path.exists(dest) else 3
    drop_leftover_tmp(dest)
    removed, kept = 0, []
    for rel, h in man["files"].items():
        target = os.path.join(dest, rel)
        if not os.path.lexists(target):
            continue
        if os.path.isfile(target) and sha256_file(target) == h:
            os.unlink(target)
            removed += 1
        else:
            kept.append(rel)
    if kept:
        write_atomic(os.path.join(dest, MANIFEST),
                     (json.dumps({"kit": TOP, "files": {r: man["files"][r] for r in kept}}, indent=1, sort_keys=True)
                      + "\n").encode("utf-8"))
    else:
        os.unlink(os.path.join(dest, MANIFEST))
    prune_empty(dest)
    if not kept and os.path.isdir(dest) and not os.listdir(dest):
        os.rmdir(dest)
    print("Removed %d files; %d of yours kept." % (removed, len(kept)))
    for rel in kept:
        print("  kept (changed or not ours): " + os.path.join(dest, rel))
    return 0


def doctor(dest):
    problems = []
    try:
        man = load_manifest(dest)
    except ValueError as err:
        print("PROBLEM: %s" % err)
        return 1
    if man is None:
        print("PROBLEM: %s is not an install of the kit (no %s)." % (dest, MANIFEST))
        return 1
    missing = [r for r in man["files"] if not os.path.isfile(os.path.join(dest, r))]
    changed = [r for r in man["files"] if r not in missing and sha256_file(os.path.join(dest, r)) != man["files"][r]]
    print("kit files: %d listed, %d missing, %d changed by you" % (len(man["files"]), len(missing), len(changed)))
    for r in missing[:20]:
        print("  missing: " + r)
    if missing:
        problems.append("missing files - install again")
    for r in changed[:20]:
        print("  changed (fine, yours): " + r)
    if not any(r.endswith("CLAUDE.md") for r in man["files"]):
        problems.append("no CLAUDE.md in the kit")
    cfg = os.path.join(os.environ.get("CLAUDE_CONFIG_DIR") or os.path.join(os.path.expanduser("~"), ".claude"),
                       "settings.json")
    if os.path.exists(cfg):
        try:
            with open(cfg, encoding="utf-8") as fh:
                if not isinstance(json.load(fh), dict):
                    raise ValueError("not a JSON object")
            print("settings.json: valid (%s), not touched" % cfg)
        except (OSError, ValueError) as err:
            problems.append("%s is not valid JSON (%s) - fix or restore it by hand; the kit never rewrites it" % (cfg, err))
    else:
        print("settings.json: none yet (fine)")
    probe = os.path.join(dest, ".poly-doctor-probe")
    try:
        write_atomic(probe, b"x")
        os.unlink(probe)
    except OSError as err:
        problems.append("%s is not writable (%s)" % (dest, err))
    if problems:
        for p in problems:
            print("PROBLEM: " + p)
        return 1
    print("doctor: 0 problems")
    return 0


def main(argv=None):
    ap = argparse.ArgumentParser(description="Poly kit installer")
    ap.add_argument("--from", dest="src", help="the kit zip: a file or an https address")
    ap.add_argument("--sha256", default="", help="the zip's SHA-256 (else SHA256SUMS beside it)")
    ap.add_argument("--dest", default=default_dest(), help="the folder (default ~/Documents/Poly Helper, an older ~/Documents/Poly-A1 install, or POLY_A1_HOME)")
    ap.add_argument("--doctor", action="store_true")
    ap.add_argument("--uninstall", action="store_true")
    ap.add_argument("--adopt", action="store_true", help="take over a Poly kit unpacked by hand (no manifest) instead of refusing it")
    a = ap.parse_args(argv)
    dest = os.path.abspath(os.path.expanduser(a.dest))
    if a.doctor:
        return doctor(dest)
    if a.uninstall:
        return uninstall(dest)
    if not a.src:
        ap.print_usage()
        return 2
    return install(a.src, a.sha256, dest, take_over=a.adopt)


if __name__ == "__main__":
    sys.exit(main())
