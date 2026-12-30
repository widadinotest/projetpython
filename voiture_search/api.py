import math
import os
import tempfile
import time
import zlib
from pathlib import Path

import numpy as np
import pandas as pd
from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS
from PIL import Image, UnidentifiedImageError

from .feature_extractor import extract_features


# ---------------------------------------------------------------
# 1. Configuration
# ---------------------------------------------------------------
app = Flask(__name__)
CORS(app)

MAX_UPLOAD_MB = 5
app.config["MAX_CONTENT_LENGTH"] = MAX_UPLOAD_MB * 1024 * 1024

ALLOWED_EXTENSIONS = {"jpg", "jpeg", "png", "webp"}
ALLOWED_FORMATS = {"JPEG", "PNG", "WEBP"}   # format réel vu par Pillow

DEFAULT_TOP_K = 5
MAX_TOP_K = 20

# Seuil minimum de similarité (0 à 1). A régler après quelques tests :
# en dessous, on considère que le résultat n'est pas pertinent.
MIN_SIMILARITY = 0.30

BASE_DIR = Path(__file__).resolve().parent
DATASET_DIR = BASE_DIR / "data" / "dataset"
TRAIN_DIR = DATASET_DIR / "train"
MODELS_DIR = BASE_DIR / "models"


# ---------------------------------------------------------------
# 2. Chargement de l'index (une seule fois au démarrage)
# ---------------------------------------------------------------
car_features = np.load(MODELS_DIR / "car_features.npy")
car_metadata = pd.read_csv(MODELS_DIR / "car_metadata.csv")

print("Index chargé :", car_features.shape)

# Fichier OPTIONNEL : models/label_names.csv
# Colonnes possibles : label, name, brand, price
# Exemple :
#   label,name,brand,price
#   78,Chrysler 300,Chrysler,250000
label_info = {}
label_file = MODELS_DIR / "label_names.csv"

if label_file.exists():
    for _, row in pd.read_csv(label_file).iterrows():
        label_info[int(row["label"])] = row.to_dict()
    print("Noms des labels chargés :", len(label_info))
else:
    print("label_names.csv absent : seuls les labels numériques seront affichés")


# ---------------------------------------------------------------
# 3. Fonctions utilitaires
# ---------------------------------------------------------------
def validate_upload(file_storage):
    """Retourne (extension, message_erreur). message_erreur = None si OK."""

    if file_storage.filename == "":
        return None, "Aucun fichier sélectionné"

    extension = file_storage.filename.rsplit(".", 1)[-1].lower() \
        if "." in file_storage.filename else ""

    if extension not in ALLOWED_EXTENSIONS:
        return None, (
            "Format non supporté. Formats acceptés : "
            + ", ".join(sorted(ALLOWED_EXTENSIONS))
        )

    # Ne pas se fier à l'extension : vérifier le contenu réel
    try:
        image = Image.open(file_storage.stream)
        image.verify()
        real_format = image.format
    except (UnidentifiedImageError, OSError):
        return None, "Le fichier n'est pas une image valide"
    finally:
        file_storage.stream.seek(0)

    if real_format not in ALLOWED_FORMATS:
        return None, "Format d'image non supporté"

    return extension, None


def parse_int(value, default, minimum, maximum):
    try:
        return max(minimum, min(maximum, int(value)))
    except (TypeError, ValueError):
        return default


def parse_float(value):
    try:
        return float(value)
    except (TypeError, ValueError):
        return None


def build_result(rank, index, similarity):
    voiture = car_metadata.iloc[int(index)]
    label = int(voiture["label"])
    info = label_info.get(label, {})

    price = info.get("price")
    price = None if price is None or pd.isna(price) else float(price)

    return {
        "rank": rank,
        "filename": voiture["filename"],
        "label": label,
        "name": info.get("name") or f"Modèle {label}",
        "brand": info.get("brand"),
        "price": price,
        "similarity": round(float(similarity), 4),
        "similarity_percent": round(float(similarity) * 100, 2),
        "image_url": f"/api/images/{voiture['filename']}",
    }


# ---------------------------------------------------------------
# 4. Routes
# ---------------------------------------------------------------
@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "message": "API de recherche de voitures opérationnelle"
    })


@app.route("/api/images/<path:filename>", methods=["GET"])
def get_image(filename):
    return send_from_directory(TRAIN_DIR, filename)


@app.errorhandler(413)
def file_too_large(_error):
    return jsonify({
        "erreur": f"Image trop volumineuse (maximum {MAX_UPLOAD_MB} Mo)"
    }), 413


@app.route("/api/recherche-image", methods=["POST"])
def recherche_image():

    if "image" not in request.files:
        return jsonify({"erreur": "Aucune image envoyée"}), 400

    uploaded_image = request.files["image"]

    extension, error = validate_upload(uploaded_image)
    if error:
        return jsonify({"erreur": error}), 400

    # Paramètres optionnels envoyés par React (FormData)
    top_k = parse_int(
        request.form.get("top_k"), DEFAULT_TOP_K, 1, MAX_TOP_K
    )
    prix_max = parse_float(request.form.get("prix_max"))

    temp_path = None
    start = time.time()

    try:
        with tempfile.NamedTemporaryFile(
            suffix=f".{extension}",
            delete=False
        ) as temp_file:
            temp_path = temp_file.name
            uploaded_image.save(temp_path)

        # Même modèle, même calcul qu'avant
        query_features = extract_features(temp_path)
        similarities = np.dot(car_features, query_features)

        # On prend plus de candidats pour pouvoir filtrer ensuite
        candidates = np.argsort(similarities)[::-1][:top_k * 5]

        results = []

        for index in candidates:
            similarity = similarities[index]

            # Les candidats sont triés : on peut s'arrêter au seuil
            if similarity < MIN_SIMILARITY:
                break

            result = build_result(len(results) + 1, index, similarity)

            if (
                prix_max is not None
                and result["price"] is not None
                and result["price"] > prix_max
            ):
                continue

            results.append(result)

            if len(results) == top_k:
                break

        if not results:
            return jsonify({
                "success": True,
                "total": 0,
                "results": [],
                "message": "Aucune voiture similaire pertinente trouvée"
            })

        return jsonify({
            "success": True,
            "total": len(results),
            "results": results,
            "duration_ms": int((time.time() - start) * 1000)
        })

    except Exception as e:
        print("Erreur recherche :", e)
        return jsonify({
            "erreur": "Erreur lors de l'analyse de l'image"
        }), 500

    finally:
        if temp_path and os.path.exists(temp_path):
            os.remove(temp_path)


# ---------------------------------------------------------------
# Catalogue des voitures du dataset (page "Voitures")
# ---------------------------------------------------------------
def demo_price(label, filename):
    """Prix de DEMONSTRATION : le dataset ne contient pas de vrais prix."""
    base = 80000 + (label * 2147) % 420000
    variation = (zlib.crc32(filename.encode()) % 21 - 10) / 100
    return int(round(base * (1 + variation), -3))


def to_int(value):
    try:
        return int(float(value))
    except (TypeError, ValueError):
        return None


def build_catalogue():
    items = []

    for index, row in car_metadata.iterrows():
        label = int(row["label"])
        info = label_info.get(label, {})

        name = str(info.get("name") or f"Modèle {label}")

        brand = info.get("brand")
        brand = str(brand) if brand and not pd.isna(brand) else "Inconnue"

        year = to_int(info.get("year"))

        # Modèle = nom sans la marque au début ni l'année à la fin
        model = name
        if name.lower().startswith(brand.lower()):
            model = name[len(brand):].strip()
        if year and model.endswith(str(year)):
            model = model[:-len(str(year))].strip()

        filename = row["filename"]

        items.append({
            "id": int(index),
            "marque": brand,
            "modele": model or name,
            "nom": name,
            "annee": year,
            "prix": demo_price(label, filename),
            "label": label,
            "filename": filename,
            "image_url": f"/api/images/{filename}",
        })

    return items


catalogue = build_catalogue()
liste_marques = sorted({item["marque"] for item in catalogue})
print("Catalogue :", len(catalogue), "voitures,", len(liste_marques), "marques")


@app.route("/api/marques", methods=["GET"])
def lister_marques():
    return jsonify({"marques": liste_marques})


@app.route("/api/voitures", methods=["GET"])
def lister_voitures():
    page = parse_int(request.args.get("page"), 1, 1, 100000)
    per_page = parse_int(request.args.get("per_page"), 12, 1, 48)

    q = (request.args.get("q") or "").strip().lower()
    marque = (request.args.get("marque") or "").strip().lower()
    prix_max = parse_float(request.args.get("prix_max"))
    tri = request.args.get("tri") or ""

    items = catalogue

    if q:
        items = [i for i in items if q in i["nom"].lower()]

    if marque:
        items = [i for i in items if i["marque"].lower() == marque]

    if prix_max is not None:
        items = [i for i in items if i["prix"] <= prix_max]

    if tri == "prix-asc":
        items = sorted(items, key=lambda i: i["prix"])
    elif tri == "prix-desc":
        items = sorted(items, key=lambda i: i["prix"], reverse=True)
    elif tri == "annee-desc":
        items = sorted(items, key=lambda i: i["annee"] or 0, reverse=True)
    elif tri == "nom":
        items = sorted(items, key=lambda i: i["nom"])

    total = len(items)
    pages = max(1, math.ceil(total / per_page))
    page = min(page, pages)

    start = (page - 1) * per_page

    return jsonify({
        "results": items[start:start + per_page],
        "total": total,
        "page": page,
        "pages": pages,
        "per_page": per_page,
    })


# ---------------------------------------------------------------
# 5. Démarrer le serveur
# ---------------------------------------------------------------
if __name__ == "__main__":
    app.run(
        host="127.0.0.1",
        port=5000,
        debug=True,
        use_reloader=False
    )