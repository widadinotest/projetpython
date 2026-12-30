
import pandas as pd
import numpy as np
from pathlib import Path
from PIL import Image

from feature_extractor import model
from tensorflow.keras.applications.resnet50 import preprocess_input


# 1. Définir les chemins
dataset_dir = Path("voiture_search/data/dataset")

metadata = pd.read_csv(dataset_dir / "metadata.csv")

# Utiliser uniquement les images Train
train_data = metadata[metadata["split"] == "train"].reset_index(drop=True)

features_list = []
batch_size = 32

print("Nombre d'images à traiter :", len(train_data))


# 2. Traiter les images par lots
for start in range(0, len(train_data), batch_size):

    batch_data = train_data.iloc[start:start + batch_size]

    images = []

    for _, row in batch_data.iterrows():

        image_path = dataset_dir / "train" / row["filename"]

        img = Image.open(image_path).convert("RGB")
        img = img.resize((224, 224))

        images.append(np.array(img))

    # Préparer le lot pour ResNet50
    batch = np.array(images, dtype=np.float32)
    batch = preprocess_input(batch)

    # Extraire les caractéristiques
    features = model.predict(batch, verbose=0)

    # Normaliser les vecteurs
    norms = np.linalg.norm(features, axis=1, keepdims=True)
    features = features / (norms + 1e-10)

    features_list.append(features)

    if (start + len(batch_data)) % 320 == 0:
        print(f"Images traitées : {start + len(batch_data)}")


# 3. Regrouper tous les vecteurs
all_features = np.concatenate(features_list, axis=0)

# 4. Sauvegarder les vecteurs
models_dir = Path("voiture_search/models")
models_dir.mkdir(exist_ok=True)

np.save(models_dir / "car_features.npy", all_features)

# 5. Sauvegarder les informations correspondantes
train_data.to_csv(
    models_dir / "car_metadata.csv",
    index=False
)

print("\nIndex construit avec succès !")
print("Dimensions des vecteurs :", all_features.shape)
print("Nombre de voitures indexées :", len(all_features))
