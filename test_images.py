
from PIL import Image
from pathlib import Path

dossier = Path("voiture_search/data/dataset/train")

for i in range(3):
    chemin = dossier / f"train_{i:05d}.png"

    img = Image.open(chemin)

    print(f"Image : {chemin.name}")
    print("Dimensions :", img.size)
    print("Format :", img.format)
    print("-------------------")
