const API_URL = "http://127.0.0.1:5000";

// 1. Tester la connexion avec Flask
export async function testerConnexion() {
    const response = await fetch(`${API_URL}/`);

    if (!response.ok) {
        throw new Error("Impossible de contacter Flask");
    }

    return await response.json();
}

// 2. Rechercher des voitures par image
//    Retourne { results, total, message }
export async function rechercherParImage(image, options = {}) {
    const formData = new FormData();

    formData.append("image", image);

    if (options.topK) {
        formData.append("top_k", options.topK);
    }

    if (options.prixMax) {
        formData.append("prix_max", options.prixMax);
    }

    let response;

    try {
        response = await fetch(
            `${API_URL}/api/recherche-image`,
            {
                method: "POST",
                body: formData
            }
        );
    } catch {
        throw new Error("Serveur injoignable. Vérifiez que Flask est lancé.");
    }

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.erreur || "Erreur de recherche");
    }

    return {
        results: data.results || [],
        total: data.total || 0,
        message: data.message || ""
    };
}

// 3. Obtenir l'URL complète d'une image
export function obtenirImage(imageUrl) {
    return `${API_URL}${imageUrl}`;
}

// 4. Liste des voitures du catalogue (pagination, recherche, filtres)
export async function listerVoitures({
    page = 1,
    parPage = 12,
    recherche = "",
    marque = "Toutes",
    prixMax = 500000,
    tri = "defaut"
} = {}) {
    const params = new URLSearchParams({
        page,
        per_page: parPage
    });

    if (recherche) params.set("q", recherche);
    if (marque && marque !== "Toutes") params.set("marque", marque);
    if (prixMax < 500000) params.set("prix_max", prixMax);
    if (tri && tri !== "defaut") params.set("tri", tri);

    let response;

    try {
        response = await fetch(`${API_URL}/api/voitures?${params}`);
    } catch {
        throw new Error("Serveur injoignable. Vérifiez que Flask est lancé.");
    }

    if (!response.ok) {
        throw new Error("Impossible de charger les voitures.");
    }

    const data = await response.json();

    return {
        ...data,
        results: data.results.map((voiture) => ({
            ...voiture,
            image: obtenirImage(voiture.image_url)
        }))
    };
}

// 5. Liste des marques (pour le filtre)
export async function listerMarques() {
    const response = await fetch(`${API_URL}/api/marques`);

    if (!response.ok) {
        throw new Error("Impossible de charger les marques.");
    }

    const data = await response.json();

    return data.marques || [];
}