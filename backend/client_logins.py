from flask import Blueprint, request, jsonify, current_app
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime

client_bp = Blueprint("client", __name__)

# ----------------- SIGNUP -----------------
@client_bp.route("/signup", methods=["POST"])
def signup():
    data = request.json
    username = data.get("username")
    email = data.get("email")
    password = data.get("password")

    if not username or not email or not password:
        return jsonify({"error": "All fields required"}), 400

    mongo = current_app.mongo.db
    if mongo.clients.find_one({"email": email}):
        return jsonify({"error": "Email already exists"}), 400

    mongo.clients.insert_one({
        "username": username,
        "email": email,
        "password": generate_password_hash(password),
        "created_at": datetime.utcnow()
    })

    return jsonify({"message": "Signup successful"}), 201


# ----------------- LOGIN -----------------
@client_bp.route("/login", methods=["POST"])
def login():
    data = request.json
    email = data.get("email")
    password = data.get("password")

    mongo = current_app.mongo.db
    client = mongo.clients.find_one({"email": email})
    if not client or not check_password_hash(client["password"], password):
        return jsonify({"error": "Invalid email or password"}), 401

    # ✅ Update last login time
    mongo.clients.update_one(
        {"_id": client["_id"]},
        {"$set": {"last_login": datetime.utcnow()}}
    )

    return jsonify({
        "message": "Login successful",
        "client": {
            "username": client["username"],
            "email": client["email"]
        }
    })


# ----------------- LOGIN HISTORY -----------------
@client_bp.route("/logins", methods=["GET"])
def client_logins():
    mongo = current_app.mongo.db
    logs = list(mongo.clients.find().sort("last_login", -1))

    for log in logs:
        log["_id"] = str(log["_id"])
        if "last_login" in log:
            log["last_login"] = log["last_login"].isoformat()

    return jsonify({"logins": logs})

