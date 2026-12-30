
import tensorflow as tf
import numpy as np

from tensorflow.keras.applications import ResNet50
from tensorflow.keras.preprocessing import image
from tensorflow.keras.applications.resnet50 import preprocess_input


# 1. Charger ResNet50 pré-entraîné
model = ResNet50(
    weights="imagenet",
    include_top=False,
    pooling="avg"
)

print("ResNet50 est chargé avec succès !")
print("Nombre de caractéristiques :", model.output_shape)


# 2. Fonction pour extraire les caractéristiques
def extract_features(image_path):

    # Charger et redimensionner l'image
    img = image.load_img(
        image_path,
        target_size=(224, 224)
    )

    # Convertir l'image en tableau NumPy
    img_array = image.img_to_array(img)

    # Ajouter une dimension batch
    img_array = np.expand_dims(img_array, axis=0)

    # Prétraiter l'image
    img_array = preprocess_input(img_array)

    # Extraire les caractéristiques
    features = model.predict(img_array, verbose=0)

    # Normaliser le vecteur
    features = features / (np.linalg.norm(features) + 1e-10)

    return features.flatten()
