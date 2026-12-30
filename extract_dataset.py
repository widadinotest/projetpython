
import pandas as pd
from pathlib import Path
from PIL import Image
from io import BytesIO

# Dossier contenant les fichiers Parquet
dataset_dir = Path("voiture_search/data/dataset")

# Fichiers source
files = {
    "train": next(dataset_dir.glob("train*.parquet")),
    "test": next(dataset_dir.glob("test*.parquet"))
}

# Informations à conserver
metadata = []

# Extraction des images
for split, parquet_path in files.items():

    print(f"\nExtraction de {split} en cours...")

    df = pd.read_parquet(parquet_path)

    output_dir = dataset_dir / split
    output_dir.mkdir(exist_ok=True)

    success = 0
    errors = 0

    for i, row in df.iterrows():

        try:
            # Récupérer les données binaires de l'image
            image_bytes = row["image"]["bytes"]

            # Récupérer le label
            label = row["label"]

            # Convertir les bytes en image
            img = Image.open(BytesIO(image_bytes)).convert("RGB")

            # Nom du fichier
            filename = f"{split}_{i:05d}.png"

            # Enregistrer l'image
            img.save(output_dir / filename, format="PNG")

            metadata.append({
                "filename": filename,
                "split": split,
                "label": label
            })

            success += 1

        except Exception as e:
            errors += 1
            if errors <= 5:
                print(f"Erreur ligne {i} : {e}")

    print(f"Images extraites : {success}")
    print(f"Erreurs : {errors}")

    del df

# Enregistrer les informations des images
metadata_df = pd.DataFrame(metadata)
metadata_df.to_csv(
    dataset_dir / "metadata.csv",
    index=False
)

print("\nExtraction terminée !")
print("Total des images :", len(metadata_df))
print("Fichier metadata.csv créé.")
