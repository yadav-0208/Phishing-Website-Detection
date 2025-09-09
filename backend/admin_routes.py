from flask import Blueprint, request, jsonify, current_app
from datetime import datetime

admin_bp = Blueprint("admin", __name__)

@admin_bp.route("/admin/login", methods=["POST"])
def admin_login():
    data = request.json
    username = data.get("username")
    password = data.get("password")

    if username == "admin" and password == "admin123":
        logins_collection = current_app.mongo.db.admin_logins
        logins_collection.insert_one({
            "username": username,
            "time": datetime.utcnow()
        })
        return jsonify({"status": "success", "admin": {"username": username}})
    
    return jsonify({"status": "error", "message": "Invalid credentials"}), 401


@admin_bp.route("/admin/logins")
def get_logins():
    logins_collection = current_app.mongo.db.admin_logins
    logins = list(logins_collection.find({}, {"_id": 0}))
    return jsonify({"logins": logins})


@admin_bp.route("/admin/save-url", methods=["POST"])
def save_url():
    data = request.json
    urls_collection = current_app.mongo.db.scanned_urls
    urls_collection.insert_one({
        "url": data.get("url"),
        "status": data.get("status"),
        "time": datetime.now()
    })
    return jsonify({"status": "saved"})


@admin_bp.route("/admin/urls")
def get_urls():
    urls_collection = current_app.mongo.db.scanned_urls
    urls = list(urls_collection.find({}, {"_id": 0}))
    return jsonify({"urls": urls})
