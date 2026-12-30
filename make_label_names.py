from pathlib import Path

import pandas as pd
from datasets import load_dataset_builder

output_file = Path("voiture_search/models/label_names.csv")

builder = load_dataset_builder("tanganke/stanford_cars")
names = builder.info.features["label"].names

TWO_WORD_BRANDS = ["Aston Martin", "Land Rover", "AM General"]


def get_brand(name):
    for brand in TWO_WORD_BRANDS:
        if name.lower().startswith(brand.lower()):
            return brand
    return name.split(" ")[0]


rows = []

for label, name in enumerate(names):
    parts = name.split(" ")
    year = parts[-1] if parts[-1].isdigit() and len(parts[-1]) == 4 else ""

    rows.append({
        "label": label,
        "name": name,
        "brand": get_brand(name),
        "year": year,
        "price": ""
    })

df = pd.DataFrame(rows)
output_file.parent.mkdir(parents=True, exist_ok=True)
df.to_csv(output_file, index=False, encoding="utf-8")

print(f"{len(df)} classes écrites dans {output_file}")
print(df[df["label"].isin([0, 1, 14, 78, 105, 141])].to_string(index=False))