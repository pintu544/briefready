"""Deploy BriefReady static files to Netlify via REST file-digest API.
Uses the custom.netlify connector credential (surrogate); never prints tokens.
Site names tried in order; reuses an existing site with one of those names.
"""
import hashlib, json, os, sys, time, urllib.error, urllib.parse, urllib.request

sys.path.insert(0, "/opt/muse/skills/custom-connector-setup/bin")
from dynamic_credentials import add_surrogate_to_request  # noqa: E402

HOST = "api.netlify.com"
PROJECT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE_NAMES = ["briefready", "briefready-codecrafters", "briefready-techbro"]
ACCOUNT_SLUG = "vikash99921"
FILES = ["index.html", "styles.css", "app.js", "engine.js"]


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *a):
        raise RuntimeError("redirect refused")


def api(path, method="GET", body=None, content_type="application/json", timeout=60):
    data = None
    if body is not None:
        data = json.dumps(body).encode() if content_type == "application/json" else body
    req = urllib.request.Request(f"https://{HOST}{path}", data=data, method=method)
    if data is not None:
        req.add_header("Content-Type", content_type)
    add_surrogate_to_request(req, "custom.netlify", allowed_hosts=[HOST])
    try:
        with urllib.request.build_opener(NoRedirect()).open(req, timeout=timeout) as r:
            raw = r.read()
            try:
                return r.status, json.loads(raw.decode())
            except ValueError:
                return r.status, raw
    except urllib.error.HTTPError as e:
        raise RuntimeError(f"{method} {path} -> HTTP {e.code}: {e.read().decode()[:500]}")


def main():
    files, by_sha1 = {}, {}
    for name in FILES:
        local = os.path.join(PROJECT, name)
        digest = hashlib.sha1(open(local, "rb").read()).hexdigest()
        files["/" + name] = digest
        by_sha1[digest] = (name, local)
    _s, sites = api("/api/v1/sites")
    site = next((s for s in sites if s.get("name") in SITE_NAMES), None)
    if not site:
        err = None
        for name in SITE_NAMES:
            try:
                _s, site = api("/api/v1/sites", method="POST", body={"name": name, "account_slug": ACCOUNT_SLUG})
                break
            except RuntimeError as e:
                err = e
                print(f"site name {name} failed: {e}", file=sys.stderr)
        if not site:
            raise RuntimeError(f"could not create site: {err}")
    print(f"site {site['name']} {site['id']}", file=sys.stderr)
    _s, deploy = api(f"/api/v1/sites/{site['id']}/deploys", method="POST", body={"files": files})
    deploy_id = deploy["id"]
    for digest in deploy.get("required") or []:
        name, local = by_sha1[digest]
        api(f"/api/v1/deploys/{deploy_id}/files/{urllib.parse.quote(name, safe='/')}",
            method="PUT", body=open(local, "rb").read(), content_type="application/octet-stream", timeout=120)
        print(f"uploaded {name}", file=sys.stderr)
    state, deadline = deploy.get("state"), time.time() + 360
    while state not in ("ready", "error"):
        if time.time() > deadline:
            raise RuntimeError(f"deploy stuck in {state}")
        time.sleep(8)
        _s, deploy = api(f"/api/v1/deploys/{deploy_id}")
        state = deploy.get("state")
        print(f"state={state}", file=sys.stderr)
    if state == "error":
        raise RuntimeError(f"deploy failed: {deploy.get('error_message')}")
    print(json.dumps({"site_name": site.get("name"), "site_url": site.get("ssl_url") or site.get("url"),
                      "deploy_id": deploy_id, "state": state}, indent=2))


if __name__ == "__main__":
    main()
