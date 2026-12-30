
from voiture_search.feature_extractor import extract_features

# Chemin de notre image
image_path = "voiture_search/data/voitures/test.jpg"

# Extraire les caractéristiques
features = extract_features(image_path)

# Afficher les résultats
print("Extraction réussie !")
print("Dimensions du vecteur :", features.shape)
print("Premières valeurs :", features[:5])
