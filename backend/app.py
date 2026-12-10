"""Optional SQS intelligence API. The current Vercel frontend remains usable without it."""
import json
import os
from functools import wraps

import firebase_admin
import mysql.connector
from firebase_admin import auth as firebase_auth, credentials
from flask import Flask, jsonify, request
from flask_cors import CORS

app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 5 * 1024 * 1024
CORS(app, origins=os.getenv("SQS_ALLOWED_ORIGINS", "").split(","), allow_headers=["Authorization", "Content-Type"])
STATUSES = {"VERIFIED_OFFICIAL", "VERIFIED_COMMUNITY", "PARTIALLY_VERIFIED", "COMMUNITY_REPORTED", "OUTDATED", "UNVERIFIED", "MISSING"}

def db():
    return mysql.connector.connect(host=os.environ["MYSQL_HOST"], port=int(os.getenv("MYSQL_PORT", "3306")), user=os.environ["MYSQL_USER"], password=os.environ["MYSQL_PASSWORD"], database=os.getenv("MYSQL_DATABASE", "sqs_game_intelligence"), autocommit=False)

def initialize_firebase():
    if not firebase_admin._apps:
        path = os.getenv("FIREBASE_SERVICE_ACCOUNT")
        firebase_admin.initialize_app(credentials.Certificate(path) if path else credentials.ApplicationDefault())

def require_admin(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        token = (request.headers.get("Authorization") or "").removeprefix("Bearer ")
        if not token:
            return jsonify(error="Authentication required"), 401
        try:
            initialize_firebase()
            identity = firebase_auth.verify_id_token(token, check_revoked=True)
        except Exception:
            return jsonify(error="Invalid or expired Firebase identity token"), 401
        connection = db()
        cursor = connection.cursor(dictionary=True)
        try:
            cursor.execute("SELECT active FROM game_admins WHERE firebase_uid=%s AND email=%s", (identity.get("uid"), identity.get("email")))
            row = cursor.fetchone()
        finally:
            cursor.close(); connection.close()
        if not row or not row["active"]:
            return jsonify(error="Administrator role required"), 403
        request.admin_identity = identity
        return fn(*args, **kwargs)
    return wrapper

@app.get("/api/health")
def health():
    return jsonify(status="ok", service="sqs-game-intelligence", database="mysql")

@app.get("/api/game-data")
def list_data():
    entity_type = request.args.get("type")
    connection = db(); cursor = connection.cursor(dictionary=True)
    try:
        if entity_type:
            cursor.execute("SELECT id, entity_type, name, status, game_version, checked_at, payload, revision, updated_at FROM game_entities WHERE entity_type=%s ORDER BY name", (entity_type,))
        else:
            cursor.execute("SELECT id, entity_type, name, status, game_version, checked_at, payload, revision, updated_at FROM game_entities ORDER BY entity_type, name")
        rows = cursor.fetchall()
        return jsonify(records=[{**row, "payload": json.loads(row["payload"]), "checked_at": str(row["checked_at"] or ""), "updated_at": str(row["updated_at"])} for row in rows])
    finally:
        cursor.close(); connection.close()

@app.get("/api/sources")
def list_sources():
    connection = db(); cursor = connection.cursor(dictionary=True)
    try:
        cursor.execute("SELECT id,title,url,source_type,publication_date,accessed_at,game_version,status,verified_fields,notes FROM game_sources ORDER BY title")
        rows = cursor.fetchall()
        result = [{"id": row["id"], "title": row["title"], "url": row["url"], "type": row["source_type"], "publicationDate": str(row["publication_date"]) if row["publication_date"] else None, "accessedAt": str(row["accessed_at"]) if row["accessed_at"] else None, "gameVersion": row["game_version"], "status": row["status"], "verifiedFields": json.loads(row["verified_fields"]), "notes": row["notes"]} for row in rows]
        return jsonify(sources=result)
    finally:
        cursor.close(); connection.close()

@app.get("/api/upgrade-costs")
def list_upgrade_costs():
    connection = db(); cursor = connection.cursor(dictionary=True)
    try:
        cursor.execute("SELECT id,entity_type,item_id,energy_capacity,from_rank,from_level,to_rank,to_level,costs,other_resources,status,source_ids,checked_at FROM game_upgrade_transitions ORDER BY entity_type,item_id,energy_capacity,from_rank,from_level")
        records = []
        for row in cursor.fetchall():
            records.append({"id": row["id"], "entityType": row["entity_type"], "itemId": row["item_id"], "energyCapacity": float(row["energy_capacity"]) if row["energy_capacity"] is not None else None, "from": {"rank": row["from_rank"], "level": row["from_level"]}, "to": {"rank": row["to_rank"], "level": row["to_level"]}, "costs": json.loads(row["costs"]), "otherResources": json.loads(row["other_resources"]) if row["other_resources"] else None, "status": row["status"], "sourceIds": json.loads(row["source_ids"]), "checkedAt": str(row["checked_at"]) if row["checked_at"] else None})
        return jsonify(transitions=records)
    finally:
        cursor.close(); connection.close()

@app.post("/api/admin/sources/import")
@require_admin
def import_sources():
    body = request.get_json(silent=True) or {}
    sources = body.get("sources")
    if not isinstance(sources, list) or len(sources) > 2000:
        return jsonify(error="Provide sources array (maximum 2000)"), 400
    connection = db(); cursor = connection.cursor(dictionary=True)
    try:
        for item in sources:
            if not isinstance(item, dict) or not all(item.get(key) for key in ("id", "title", "url", "type", "status")) or item["status"] not in STATUSES:
                connection.rollback(); return jsonify(error="Invalid source envelope", source=item.get("id") if isinstance(item, dict) else None), 400
            cursor.execute("SELECT id,title,url,source_type,publication_date,accessed_at,game_version,status,verified_fields,notes FROM game_sources WHERE id=%s FOR UPDATE", (item["id"],))
            before = cursor.fetchone()
            cursor.execute("""INSERT INTO game_sources(id,title,url,source_type,publication_date,accessed_at,game_version,status,verified_fields,notes)
                VALUES(%s,%s,%s,%s,%s,%s,%s,%s,%s,%s) ON DUPLICATE KEY UPDATE title=VALUES(title),url=VALUES(url),source_type=VALUES(source_type),publication_date=VALUES(publication_date),accessed_at=VALUES(accessed_at),game_version=VALUES(game_version),status=VALUES(status),verified_fields=VALUES(verified_fields),notes=VALUES(notes)""",
                (item["id"], item["title"], item["url"], item["type"], item.get("publicationDate") or None, item.get("accessedAt") or None, item.get("gameVersion"), item["status"], json.dumps(item.get("verifiedFields", [])), item.get("notes")))
            cursor.execute("INSERT INTO game_audit_log(firebase_uid,email,action,entity_id,before_payload,after_payload) VALUES(%s,%s,%s,%s,%s,%s)", (request.admin_identity["uid"], request.admin_identity.get("email", ""), "UPDATE_SOURCE" if before else "ADD_SOURCE", item["id"], json.dumps(before, default=str) if before else None, json.dumps(item, ensure_ascii=False)))
        connection.commit(); return jsonify(imported=len(sources)), 201
    except Exception:
        connection.rollback(); app.logger.exception("Source import failed"); return jsonify(error="Source import failed; transaction rolled back"), 500
    finally:
        cursor.close(); connection.close()

@app.post("/api/admin/game-data/import")
@require_admin
def import_records():
    body = request.get_json(silent=True) or {}
    rows = body.get("records")
    if not isinstance(rows, list) or len(rows) > 5000:
        return jsonify(error="Provide records array (maximum 5000)"), 400
    connection = db(); cursor = connection.cursor(dictionary=True)
    try:
        for row in rows:
            if not isinstance(row, dict) or not row.get("id") or not row.get("name") or not row.get("entityType") or not isinstance(row.get("fields"), dict) or row.get("status") not in STATUSES:
                connection.rollback(); return jsonify(error="Invalid entity envelope", record=row.get("id") if isinstance(row, dict) else None), 400
            if not isinstance(row.get("sources", []), list):
                connection.rollback(); return jsonify(error="Entity sources must be an array", record=row["id"]), 400
            referenced = set(row.get("sources", []))
            for field_name, entry in row["fields"].items():
                if not isinstance(entry, dict) or entry.get("status") not in STATUSES or not isinstance(entry.get("sourceIds", []), list) or "value" not in entry:
                    connection.rollback(); return jsonify(error="Invalid field evidence envelope", record=row["id"], field=field_name), 400
                referenced.update(entry.get("sourceIds", []))
            cursor.execute("SELECT id FROM game_sources WHERE id IN (%s)" % ",".join(["%s"] * len(referenced)) if referenced else "SELECT id FROM game_sources WHERE 1=0", tuple(referenced))
            known = {item["id"] for item in cursor.fetchall()}
            if referenced - known:
                connection.rollback(); return jsonify(error="Unknown source reference", record=row["id"]), 400
            cursor.execute("SELECT payload FROM game_entities WHERE id=%s FOR UPDATE", (row["id"],)); found = cursor.fetchone()
            before = json.loads(found["payload"]) if found else None
            cursor.execute("""INSERT INTO game_entities(id,entity_type,name,status,game_version,checked_at,payload,revision)
                VALUES(%s,%s,%s,%s,%s,%s,%s,1) ON DUPLICATE KEY UPDATE entity_type=VALUES(entity_type),name=VALUES(name),status=VALUES(status),game_version=VALUES(game_version),checked_at=VALUES(checked_at),payload=VALUES(payload),revision=revision+1""",
                (row["id"], row["entityType"], row["name"], row["status"], row.get("gameVersion"), row.get("checkedAt") or None, json.dumps(row, ensure_ascii=False)))
            cursor.execute("DELETE FROM game_entity_sources WHERE entity_id=%s", (row["id"],))
            for source_id in row.get("sources", []): cursor.execute("INSERT INTO game_entity_sources(entity_id,source_id) VALUES(%s,%s)", (row["id"], source_id))
            cursor.execute("INSERT INTO game_audit_log(firebase_uid,email,action,entity_id,before_payload,after_payload) VALUES(%s,%s,%s,%s,%s,%s)", (request.admin_identity["uid"], request.admin_identity.get("email", ""), "IMPORT" if not found else "UPDATE", row["id"], json.dumps(before) if before else None, json.dumps(row, ensure_ascii=False)))
        connection.commit()
        return jsonify(imported=len(rows)), 201
    except Exception:
        connection.rollback(); app.logger.exception("Game data import failed"); return jsonify(error="Import failed; transaction rolled back"), 500
    finally:
        cursor.close(); connection.close()

@app.post("/api/admin/upgrade-costs/import")
@require_admin
def import_upgrade_costs():
    body = request.get_json(silent=True) or {}
    rows = body.get("transitions")
    if not isinstance(rows, list) or len(rows) > 10000:
        return jsonify(error="Provide transitions array (maximum 10000)"), 400
    resources = {"credits", "blueprints", "aCoins", "pilotMarks", "implantParts", "basicModParts", "eliteModParts"}
    connection = db(); cursor = connection.cursor(dictionary=True)
    try:
        for row in rows:
            if not isinstance(row, dict) or not row.get("id") or not row.get("itemId") or row.get("entityType") not in {"mech", "weapon", "pilot", "implant", "mod"} or row.get("status") not in STATUSES or not isinstance(row.get("from"), dict) or not isinstance(row.get("to"), dict) or not isinstance(row.get("costs"), dict):
                connection.rollback(); return jsonify(error="Invalid upgrade transition", record=row.get("id") if isinstance(row, dict) else None), 400
            refs = row.get("sourceIds", [])
            if not isinstance(refs, list):
                connection.rollback(); return jsonify(error="sourceIds must be an array", record=row["id"]), 400
            cursor.execute("SELECT id FROM game_sources WHERE id IN (%s)" % ",".join(["%s"] * len(refs)) if refs else "SELECT id FROM game_sources WHERE 1=0", tuple(refs))
            if set(refs) - {item["id"] for item in cursor.fetchall()}:
                connection.rollback(); return jsonify(error="Unknown source reference", record=row["id"]), 400
            costs = {key: row["costs"].get(key) for key in resources}
            if any(value is not None and (not isinstance(value, (int, float)) or value < 0) for value in costs.values()):
                connection.rollback(); return jsonify(error="Costs must be nonnegative numbers or null", record=row["id"]), 400
            cursor.execute("SELECT costs,status FROM game_upgrade_transitions WHERE id=%s FOR UPDATE", (row["id"],)); before = cursor.fetchone()
            cursor.execute("""INSERT INTO game_upgrade_transitions(id,entity_type,item_id,energy_capacity,from_rank,from_level,to_rank,to_level,costs,other_resources,status,source_ids,checked_at)
                VALUES(%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s) ON DUPLICATE KEY UPDATE entity_type=VALUES(entity_type),item_id=VALUES(item_id),energy_capacity=VALUES(energy_capacity),from_rank=VALUES(from_rank),from_level=VALUES(from_level),to_rank=VALUES(to_rank),to_level=VALUES(to_level),costs=VALUES(costs),other_resources=VALUES(other_resources),status=VALUES(status),source_ids=VALUES(source_ids),checked_at=VALUES(checked_at)""",
                (row["id"], row["entityType"], row["itemId"], row.get("energyCapacity"), row["from"]["rank"], row["from"]["level"], row["to"]["rank"], row["to"]["level"], json.dumps(costs), json.dumps(row.get("otherResources")) if row.get("otherResources") is not None else None, row["status"], json.dumps(refs), row.get("checkedAt") or None))
            cursor.execute("INSERT INTO game_audit_log(firebase_uid,email,action,entity_id,before_payload,after_payload) VALUES(%s,%s,%s,%s,%s,%s)", (request.admin_identity["uid"], request.admin_identity.get("email", ""), "UPDATE_COST" if before else "ADD_COST", row["id"], json.dumps(before) if before else None, json.dumps(row, ensure_ascii=False)))
        connection.commit(); return jsonify(imported=len(rows)), 201
    except Exception:
        connection.rollback(); app.logger.exception("Upgrade cost import failed"); return jsonify(error="Cost import failed; transaction rolled back"), 500
    finally:
        cursor.close(); connection.close()

@app.get("/api/admin/audit")
@require_admin
def audit():
    connection = db(); cursor = connection.cursor(dictionary=True)
    try:
        cursor.execute("SELECT id,firebase_uid,email,action,entity_id,before_payload,after_payload,created_at FROM game_audit_log ORDER BY id DESC LIMIT 500")
        rows = cursor.fetchall()
        for row in rows:
            row["before_payload"] = json.loads(row["before_payload"]) if row["before_payload"] else None
            row["after_payload"] = json.loads(row["after_payload"]) if row["after_payload"] else None
            row["created_at"] = str(row["created_at"])
        return jsonify(entries=rows)
    finally:
        cursor.close(); connection.close()

if __name__ == "__main__":
    app.run(host="127.0.0.1", port=int(os.getenv("PORT", "5000")), debug=False)
