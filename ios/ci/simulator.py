#!/usr/bin/env python3
"""simulator.py small|large: prints the ID of a simulator with a small or a very large iPhone, on the newest iOS that has one. Makes it if it isn't there."""
import json, re, subprocess, sys

def simctl(*a):
    return subprocess.run(["xcrun", "simctl", *a], check=True, capture_output=True, text=True).stdout

want = sys.argv[1]
def grade(name):
    """How well a phone fits, higher is better. None: not at all."""
    if want == "small":
        for i, n in enumerate([r"iPhone SE \(3rd", r"iPhone SE", r"iPhone 1[23] mini", r"iPhone \d+e$"]):
            if re.match(n, name): return 9 - i
        return None
    m = re.match(r"iPhone (\d+) Pro Max$", name)
    return int(m.group(1)) if m else None

runtimes = [r for r in json.loads(simctl("list", "runtimes", "-j"))["runtimes"] if r.get("isAvailable") and r["identifier"].split(".")[-1].startswith("iOS")]
runtimes.sort(key=lambda r: [int(n) for n in r["version"].split(".")], reverse=True)
found = []
for age, r in enumerate(runtimes):
    for t in r.get("supportedDeviceTypes", []):
        g = grade(t["name"])
        if g is not None: found.append((g, -age, r, t))
if not found: sys.exit("No %s iPhone among the simulators on this Mac" % want)
g, age, r, t = max(found, key=lambda f: f[:2])
print("%s, iOS %s" % (t["name"], r["version"]), file=sys.stderr)
for d in json.loads(simctl("list", "devices", "available", "-j"))["devices"].get(r["identifier"], []):
    if d.get("deviceTypeIdentifier") == t["identifier"]: print(d["udid"]); break
else: print(simctl("create", "KOTB " + want, t["identifier"], r["identifier"]).strip())
