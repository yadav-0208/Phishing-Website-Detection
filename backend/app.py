from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
from admin_routes import admin_bp
from client_logins import client_bp
from flask_pymongo import PyMongo
import pickle
from urllib.parse import urlparse
import requests
import ipaddress
import asyncio
from pyppeteer import launch
import io
import os
import nest_asyncio

# Allow asyncio inside Flask
nest_asyncio.apply()

app = Flask(__name__)
CORS(app)

# MongoDB connection string
app.config["MONGO_URI"] = "mongodb://127.0.0.1:27017/phishingDb"
mongo = PyMongo(app)
app.mongo = mongo

# Register blueprints
app.register_blueprint(admin_bp)
app.register_blueprint(client_bp, url_prefix="/client")
print("✅ Routes registered")

# Load ML model
try:
    model = pickle.load(open("phishing.pkl", "rb"))
    vectorizer = pickle.load(open("vectorizer.pkl", "rb"))
    print("✅ Model & Vectorizer loaded successfully")
except Exception as e:
    print("❌ Error loading model/vectorizer:", e)
    model, vectorizer = None, None

# Safe domains whitelist
SAFE_DOMAINS = {
    "facebook.com", "www.facebook.com",
    "instagram.com", "www.instagram.com",
    "google.com", "www.google.com",
    "paypal.com", "www.paypal.com",
    "flipkart.com", "www.flipkart.com",
    "amazon.com", "www.amazon.com"
    "checkphish.com","www.checkphish.com"
}

# ---------------- Helpers ----------------
def fetch_page_content(url: str) -> str:
    try:
        r = requests.get(url, timeout=5)
        if r.status_code == 200:
            return r.text.lower()
    except requests.RequestException:
        pass
    return ""

def is_suspicious_content(content: str) -> bool:
    """
    Detect strong phishing indicators only.
    Avoid generic login/password keywords.
    """
    suspicious_phrases = [
        "update your account",
        "confirm your card",
        "account suspended",
        "unauthorized login",
        "account compromised",
        "verify identity",
        "click here to reset"
    ]
    content_lower = content.lower()
    return any(phrase in content_lower for phrase in suspicious_phrases)

def is_private_ip(host: str) -> bool:
    try:
        return ipaddress.ip_address(host).is_private
    except ValueError:
        return False

def features_for_model(parsed):
    return (parsed.netloc or "") + (parsed.path or "")

def is_valid_url(url: str) -> bool:
    p = urlparse(url)
    return bool(p.scheme and p.netloc)

def find_chromium():
    base = os.path.expanduser("~/.local/share/pyppeteer/local-chromium")
    if not os.path.isdir(base):
        return None
    revs = [d for d in os.listdir(base) if os.path.isdir(os.path.join(base, d))]
    if not revs:
        return None
    rev = sorted(revs)[-1]
    cand = os.path.join(base, rev, "chrome-linux", "chrome")
    return cand if os.path.exists(cand) else None

CHROMIUM_PATH = find_chromium()

# ---------------- Screenshot ----------------
async def capture_screenshot(url: str) -> bytes:
    launch_args = [
        "--no-sandbox",
        "--disable-setuid-sandbox",
        "--disable-dev-shm-usage",
        "--disable-gpu",
    ]
    kwargs = {"headless": True, "args": launch_args}
    if CHROMIUM_PATH:
        kwargs["executablePath"] = CHROMIUM_PATH

    browser = await launch(**kwargs)
    page = await browser.newPage()
    await page.setViewport({"width": 1280, "height": 800})
    try:
        await page.goto(url, {"waitUntil": "networkidle2", "timeout": 20000})
        png = await page.screenshot({"fullPage": True})
        return png
    finally:
        await browser.close()

# ---------------- API ----------------
@app.route("/scan", methods=["POST"])
def scan_url():
    data = request.get_json() or {}
    url = (data.get("url") or "").strip()
    client_id = (data.get("client_id") or "guest").strip()   # <--- NEW FIELD

    print("🔹 Input URL:", url, "🔹 Client:", client_id)

    if not is_valid_url(url):
        return jsonify({
            "status": "❌ Invalid URL",
            "sourceUrl": url,
            "domain": None,
            "path": None,
            "screenshotUrl": None
        })

    parsed = urlparse(url)
    host = (parsed.hostname or "").lower()
    path = parsed.path or "/"
    cleaned = features_for_model(parsed)

    status = "❌ Could not classify this URL."

    # ML model logic ...
    try:
        if host in SAFE_DOMAINS:
            status = "✅ Healthy Website (Whitelisted)"
        elif model and vectorizer:
            pred = model.predict(vectorizer.transform([cleaned]))[0]
            is_good = (pred == "good") or (pred == 0)
            status = "✅ Healthy Website" if is_good else "⚠️ Phishing Website"
        else:
            status = "❌ Model not loaded"
    except Exception as e:
        print("❌ Model Error:", e)

    # Content & ngrok overrides ...
    if host not in SAFE_DOMAINS:
        page_content = fetch_page_content(url)
        if page_content and is_suspicious_content(page_content):
            if "Healthy" in status:
                status = "⚠️ Phishing Website (Content override)"
            elif "Phishing" in status:
                status = "⚠️ Phishing Website (Content confirmed)"

    if "ngrok" in host or is_private_ip(host) or host in {"localhost", "127.0.0.1"}:
        page_content = fetch_page_content(url)
        if page_content and not is_suspicious_content(page_content):
            status = "✅ Healthy Website (Local/Ngrok override)"

    result = {
        "client_id": client_id,   # <--- save client id
        "status": status,
        "sourceUrl": url,
        "domain": host,
        "path": path,
        "screenshotUrl": f"http://127.0.0.1:5000/screenshot?url={url}"
    }

    try:
        mongo.db.scanned_urls.insert_one(result)
        print("✅ URL saved to MongoDB for client:", client_id)
    except Exception as e:
        print("❌ MongoDB Save Error:", e)

    return jsonify(result)


# ---------------- Fetch scanned URLs ----------------
@app.route("/scanned-urls", methods=["GET"])
def get_scanned_urls():
    urls = list(mongo.db.scanned_urls.find({}, {"_id": 0}))
    return jsonify(urls)

@app.route("/client-history/<client_id>", methods=["GET"])
def client_history(client_id):
    scans = list(mongo.db.scanned_urls.find(
        {"client_id": client_id},
        {"_id": 0}
    ))
    return jsonify(scans)

    
    
# ---------------- Screenshot API ----------------
@app.route("/screenshot")
def screenshot():
    url = (request.args.get("url") or "").strip()
    if not url:
        return {"error": "Missing url parameter"}, 400
    try:
        loop = asyncio.new_event_loop()
        asyncio.set_event_loop(loop)
        png = loop.run_until_complete(capture_screenshot(url))
        loop.close()
        return send_file(io.BytesIO(png), mimetype="image/png", as_attachment=False, download_name="screenshot.png")
    except Exception as e:
        print("❌ Screenshot Error:", e)
        return {"error": "Failed to capture screenshot"}, 500

# ---------------- Run App ----------------
if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=False, use_reloader=False, threaded=False)
