#!/usr/bin/env python3
"""App Store Connect, with nothing but Python and openssl.
Registers the bundle ID and switches on iCloud for it, if that isn't done yet. Then it looks whether App Store Connect has an app for it.
Leaves with 0 if it has, with 3 if only the app is missing, and with 1 if Apple said no. Then the last line says what to do.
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

class No(Exception):
    """Apple said no. code is 0 when there was no answer at all."""
    def __init__(self, what, code, why):
        super().__init__("App Store Connect said no. %s: %s (%s)" % (what, code or "no answer", why)); self.what, self.code, self.why = what, code, why
    def advice(self):
        if self.code == 401: return "The Key ID, the Issuer ID or the key itself is wrong, or the key was revoked. Check the secrets ASC_KEY_ID, ASC_ISSUER_ID and ASC_KEY_P8."
        if "AGREEMENT" in self.why: return "Apple waits for you to sign an agreement: appstoreconnect.apple.com, Business. Then run this again."
        if self.what == "POST bundleIds" and self.code == 409: return "Apple does not give out this bundle ID. Most likely somebody else has it. Put another one, like com.yourname.kingofthebugs, into the secret BUNDLE_ID. Then run this again."
        if self.code == 403: return "This key may not do that. It has to be a team key with Admin access. Put a new one into the secrets ASC_KEY_ID and ASC_KEY_P8. Then run this again."
        if self.code == 429 or self.code >= 500 or not self.code: return "That is on Apple's side. Wait a few minutes and run this again."
        return "The line above says what Apple did not like."

def call(method, path, body=None):
    req = urllib.request.Request("https://api.appstoreconnect.apple.com/v1/" + path, method=method, data=json.dumps(body).encode() if body else None,
                                 headers={"Authorization": "Bearer " + call.token, "Content-Type": "application/json"})
    what = "%s %s" % (method, path.split("?")[0].split("/")[0])
    try:
        with urllib.request.urlopen(req, timeout=60) as r: return json.loads(r.read() or b"{}")
    except urllib.error.HTTPError as e:
        try: why = ", ".join(sorted({x.get("code", "?") for x in json.loads(e.read())["errors"]}))   # the codes only: the sentences can have IDs in them
        except Exception: why = "no reason given"
        raise No(what, e.code, why) from None
    except OSError: raise No(what, 0, "the connection failed") from None

def main():
    env = os.environ
    call.token = token(env["KEY_PATH"], env["KEY_ID"], env["ISSUER_ID"])
    wanted = env["APP_BUNDLE_ID"]; q = urllib.parse.quote(wanted)
    ids = [b for b in call("GET", "bundleIds?limit=200&filter[identifier]=" + q)["data"] if b["attributes"]["identifier"] == wanted]
    refused = None
    if ids: print("The bundle ID is registered.")
    else:
        try:
            ids = [call("POST", "bundleIds", {"data": {"type": "bundleIds", "attributes": {"identifier": wanted, "name": "King of the Bugs", "platform": "IOS"}}})["data"]]
            print("Registered the bundle ID.")
        except No as e: refused = e   # only a reason to stop if there is no app either
    if ids:
        try:
            has = {c["attributes"]["capabilityType"] for c in call("GET", "bundleIds/%s/bundleIdCapabilities" % ids[0]["id"])["data"]}
            if "ICLOUD" not in has:
                call("POST", "bundleIdCapabilities", {"data": {"type": "bundleIdCapabilities", "attributes": {"capabilityType": "ICLOUD", "settings": [{"key": "ICLOUD_VERSION", "options": [{"key": "XCODE_6"}]}]},
                     "relationships": {"bundleId": {"data": {"type": "bundleIds", "id": ids[0]["id"]}}}}})
            print("iCloud is on.")
        except No as e: print("%s\n::warning title=iCloud is not on::Could not switch on iCloud for the bundle ID. By hand: developer.apple.com/account, Identifiers, King of the Bugs, tick iCloud, Save." % e)
    apps = call("GET", "apps?limit=200&fields[apps]=bundleId&filter[bundleId]=" + q)["data"]
    if any(a["attributes"]["bundleId"] == wanted for a in apps): print("The app record is there."); return 0
    if refused: raise refused
    return 3

if __name__ == "__main__":
    try: sys.exit(main())
    except No as e: print("%s\n::error title=App Store Connect said no::%s" % (e, e.advice())); sys.exit(1)
