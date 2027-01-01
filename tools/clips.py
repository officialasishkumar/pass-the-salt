"""Generate the six signed lines, then read each clip back with IRIS 5. Writes evidence/round-trip.json."""
import base64, json, os, sys, time, urllib.request, concurrent.futures as cf
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
for l in open(f"{ROOT}/.env.local"):
    if "=" in l: k, v = l.strip().split("=", 1); os.environ.setdefault(k, v)
API, H = "https://api.sign-speak.com/v1", {"Authorization": "Bearer " + os.environ["SIGN_SPEAK_API_KEY"], "Content-Type": "application/json"}
LINES = {"salt": "Can you pass the salt?", "day": "How was your day?", "funny": "I will tell you why we are laughing.",
         "more": "Do you want more food?", "help": "Do you need help?", "love": "I love you."}
def call(path, body=None):
    r = urllib.request.Request(API + path, json.dumps(body).encode() if body else None, H)
    try: return json.load(urllib.request.urlopen(r, timeout=60))
    except urllib.error.HTTPError as e: raise SystemExit(f"{path} {e.code} {e.read()[:400]}")
def wait(path):
    t = time.time()
    while time.time() - t < 150:
        j = call(path)
        if j["status"] in ("completed", "failed", "canceled"): return j, round(time.time() - t, 1)
        time.sleep(1)
    return j, None
def one(item):
    name, text = item
    model = os.environ.get("SLG", "slg.3.lg")
    g, tg = wait("/sign/generations/" + call("/sign/generations", {"model": model, "input": {"text": text}, "avatar": "v2-subject-2"})["id"])
    if g["status"] != "completed": return name, {"error": g.get("error")}
    url = g["output"].get("download_url") or g["output"].get("url")
    p = f"{ROOT}/public/clips/{name}.mp4"; urllib.request.urlretrieve(url, p)
    out = {"line": text, "generated_by": g["model"], "generate_s": tg, "read": {}}
    data = base64.b64encode(open(p, "rb").read()).decode()
    for m in ("iris.5.glance", "iris.5.view"):
        r, tr = wait("/sign/translations/" + call("/sign/translations", {"model": m, "input": {"data": data, "mime_type": "video/mp4"}})["id"])
        out["read"][m] = {"text": r.get("text"), "seconds": tr, "status": r["status"], "error": r.get("error")}
    return name, out
with cf.ThreadPoolExecutor(6) as ex: res = dict(ex.map(one, LINES.items()))
json.dump(res, open(f"{ROOT}/evidence/round-trip.json", "w"), indent=1)
print(json.dumps(res, indent=1))
