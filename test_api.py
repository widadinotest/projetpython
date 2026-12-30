
import requests

url = "http://127.0.0.1:5000/api/recherche-image"

image_path = "voiture_search/data/voitures/test.jpg"

with open(image_path, "rb") as image:
    response = requests.post(
        url,
        files={"image": image}
    )

print("Code HTTP :", response.status_code)

print("Résultats :")
print(response.json())
