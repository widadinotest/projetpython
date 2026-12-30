
import pandas as pd
from pathlib import Path

dataset_dir = Path("voiture_search/data/dataset")

train_path = next(dataset_dir.glob("train*.parquet"))
test_path = next(dataset_dir.glob("test*.parquet"))

train_df = pd.read_parquet(train_path)
test_df = pd.read_parquet(test_path)

print("Dimensions Train :", train_df.shape)
print("Dimensions Test :", test_df.shape)

print("Colonnes :", train_df.columns.tolist())

print("\nPremières lignes :")
print(train_df.head())

print("\nType de la colonne image :")
print(type(train_df.loc[0, "image"]))
