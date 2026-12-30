
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt

from pathlib import Path
from PIL import Image

from feature_extractor import extract_features


# 1. Charger notre index
dataset_dir = Path("voiture_search/data/dataset")
models_dir = Path("voiture_search/models")

car_features = np.load(models_dir / "car_features.npy")
car_metadata = pd.read_csv(models_dir / "car_metadata.csv")

print("Index chargé :", car_features.shape)


# 2. Fonction de recherche
def search_similar_cars(image_path, top_k=5):

    image_path = Path(image_path)

    if not image_path.is_file():
        print("Image introuvable !")
        return

    # Extraire les caractéristiques de la photo
    query_features = extract_features(str(image_path))

    # Calculer les similarités cosinus
    similarities = np.dot(car_features, query_features)

    # Récupérer les meilleurs résultats
    best_indices = np.argsort(similarities)[::-1][:top_k]

    # Préparer l'affichage
    fig, axes = plt.subplots(
        2, 3,
        figsize=(14, 8)
    )

    axes = axes.flatten()

    # Afficher la photo recherchée
    axes[0].imshow(Image.open(image_path))
    axes[0].set_title("Photo recherchée")

    # Afficher les voitures similaires
    for rank, index in enumerate(best_indices, start=1):

        voiture = car_metadata.iloc[index]

        filename = voiture["filename"]

        result_path = dataset_dir / "train" / filename

        img = Image.open(result_path)

        axes[rank].imshow(img)

        score = similarities[index]

        axes[rank].set_title(
            f"Résultat {rank}\n"
            f"Label : {voiture['label']}\n"
            f"Similarité : {score:.4f}"
        )

        print(
            f"Résultat {rank} : {filename} "
            f"| Similarité : {score:.4f}"
        )

    # Cacher le dernier emplacement inutilisé
    axes[5].axis("off")

    for ax in axes:
        ax.axis("off")

    plt.tight_layout()
    plt.show()


# 3. Tester le moteur
image_path = input(
    "\nEntrez le chemin de votre image : "
)

search_similar_cars(image_path)
