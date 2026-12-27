#!/usr/bin/env python3
"""App Store Connect, with nothing but Python and openssl.
  asc.py app-id   registers the bundle ID and switches on iCloud for it, if that isn't done yet
  asc.py record   is there an app in App Store Connect for it? Leaves with 3 if not
Reads KEY_PATH, KEY_ID, ISSUER_ID and APP_BUNDLE_ID. This log is public: it never prints an ID, a name or an answer of Apple's as it is."""
import base64, json, os, subprocess, sys, time, urllib.error, urllib.parse, urllib.request

def b64(b): return base64.urlsafe_b64encode(b).rstrip(b"=")

def token(key, kid, iss):
    now = int(time.time())
    part = b64(json.dumps({"alg": "ES256", "kid": kid, "typ": "JWT"}).encode()) + b"." + b64(json.dumps({"iss": iss, "iat": now, "exp": now + 600, "aud": "appstoreconnect-v1"}).encode())
    der = subprocess.run(["openssl", "dgst", "-sha256", "-sign", key], input=part, capture_output=True, check=True).stdout
    # openssl answers with two numbers in a DER list; the token wants them bare, 32 bytes each
    i, out = 2, b""
    for _ in range(2):
        n = der[i + 1]; out += der[i + 2:i + 2 + n].lstrip(b"\0").rjust(32, b"\0"); i += 2 + n
    return (part + b"." + b64(out)).decode()

class No(Exception): pass

def call(method, path, body=None):
    req = urllib.request.Request("https://api.appstoreconnect.apple.com/v1/" + path, method=method, data=json.dumps(body).encode() if body else None,
                                 headers={"Authorization": "Bearer " + call.token, "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=60) as r: return json.loads(r.read() or b"{}")
    except urllib.error.HTTPError as e:
        try: why = ", ".join(sorted({x.get("code", "?") for x in json.loads(e.read())["errors"]}))   # the codes only: the sentences can have IDs in them
        except Exception: why = "no reason given"
        raise No("%s %s: %s (%s)" % (method, path.split("?")[0].split("/")[0], e.code, why))

def main():
    env = os.environ
    call.token = token(env["KEY_PATH"], env["KEY_ID"], env["ISSUER_ID"])
    wanted = env["APP_BUNDLE_ID"]; q = urllib.parse.quote(wanted)
    if sys.argv[1] == "record":
        apps = call("GET", "apps?limit=200&fields[apps]=bundleId&filter[bundleId]=" + q)["data"]
        if any(a["attributes"]["bundleId"] == wanted for a in apps): print("The app record is there."); return 0
        return 3
    if sys.argv[1] == "app-id":
        ids = [b for b in call("GET", "bundleIds?limit=200&filter[identifier]=" + q)["data"] if b["attributes"]["identifier"] == wanted]
        if ids: print("The bundle ID is registered.")
        else:
            ids = [call("POST", "bundleIds", {"data": {"type": "bundleIds", "attributes": {"identifier": wanted, "name": "King of the Bugs", "platform": "IOS"}}})["data"]]
            print("Registered the bundle ID.")
        has = {c["attributes"]["capabilityType"] for c in call("GET", "bundleIds/%s/bundleIdCapabilities" % ids[0]["id"])["data"]}
        if "ICLOUD" in has: print("iCloud is on."); return 0
        call("POST", "bundleIdCapabilities", {"data": {"type": "bundleIdCapabilities", "attributes": {"capabilityType": "ICLOUD", "settings": [{"key": "ICLOUD_VERSION", "options": [{"key": "XCODE_6"}]}]},
             "relationships": {"bundleId": {"data": {"type": "bundleIds", "id": ids[0]["id"]}}}}})
        print("Switched on iCloud."); return 0
    sys.exit("asc.py app-id | record")

if __name__ == "__main__":
    try: sys.exit(main())
    except No as e: print("App Store Connect said no. " + str(e)); sys.exit(2)
