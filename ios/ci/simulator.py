#!/usr/bin/env python3
"""simulator.py small|notch|large [iOS]: prints the ID of a simulator with a small iPhone, the smallest one with a notch, or a very large one with an island.
On the newest iOS that has one, or on the newest that begins with the given number: 18 or 17.5. Makes it if it isn't there."""
import json, re, subprocess, sys

def simctl(*a):
    return subprocess.run(["xcrun", "simctl", *a], check=True, capture_output=True, text=True).stdout

want, ios = sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else ""
def grade(name):
    """How well a phone fits, higher is better. None: not at all."""
    first = {"small": [r"iPhone SE \(3rd", r"iPhone SE", r"iPhone 1[23] mini", r"iPhone \d+e$"], "notch": [r"iPhone 13 mini", r"iPhone 1[1-4]$", r"iPhone XR"]}
    if want in first:
        for i, n in enumerate(first[want]):
            if re.match(n, name): return 9 - i
        return None
    m = re.match(r"iPhone (\d+) Pro Max$", name)
    return int(m.group(1)) if m else None

runtimes = [r for r in json.loads(simctl("list", "runtimes", "-j"))["runtimes"] if r.get("isAvailable") and r["identifier"].split(".")[-1].startswith("iOS")
            and (r["version"] + ".").startswith(ios + "." if ios else "")]
runtimes.sort(key=lambda r: [int(n) for n in r["version"].split(".")], reverse=True)
found = []
for age, r in enumerate(runtimes):
    for t in r.get("supportedDeviceTypes", []):
        g = grade(t["name"])
        if g is not None: found.append((g, -age, r, t))
if not found: sys.exit("No %s iPhone %samong the simulators on this Mac" % (want, "with iOS %s " % ios if ios else ""))
g, age, r, t = max(found, key=lambda f: f[:2])
print("%s, iOS %s" % (t["name"], r["version"]), file=sys.stderr)
for d in json.loads(simctl("list", "devices", "available", "-j"))["devices"].get(r["identifier"], []):
    if d.get("deviceTypeIdentifier") == t["identifier"]: print(d["udid"]); break
else: print(simctl("create", ("KOTB %s %s" % (want, ios)).strip(), t["identifier"], r["identifier"]).strip())
