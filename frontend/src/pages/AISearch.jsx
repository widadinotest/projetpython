import { useState } from "react";
import { rechercherParImage, obtenirImage } from "../services/api";
import { Search, Upload, Image as ImageIcon, X } from "lucide-react";

const MAX_SIZE_MB = 5;
const TYPES_ACCEPTES = ["image/jpeg", "image/png", "image/webp"];

export default function AISearch() {

    const [image, setImage] = useState(null);
    const [preview, setPreview] = useState("");
    const [results, setResults] = useState([]);
    const [message, setMessage] = useState("");
    const [searched, setSearched] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // Choisir une image (ordinateur ou appareil photo du téléphone)
    function choisirImage(event) {

        const file = event.target.files[0];

        if (!file) return;

        if (!TYPES_ACCEPTES.includes(file.type)) {
            setError("Format non supporté. Utilisez JPG, PNG ou WEBP.");
            return;
        }

        if (file.size > MAX_SIZE_MB * 1024 * 1024) {
            setError(`Image trop volumineuse (maximum ${MAX_SIZE_MB} Mo).`);
            return;
        }

        if (preview) URL.revokeObjectURL(preview);

        setImage(file);
        setPreview(URL.createObjectURL(file));
        reinitialiserResultats();
        event.target.value = "";
    }

    function reinitialiserResultats() {
        setResults([]);
        setMessage("");
        setSearched(false);
        setError("");
    }

    // Annuler l'image choisie
    function annulerImage() {
        if (preview) URL.revokeObjectURL(preview);

        setImage(null);
        setPreview("");
        reinitialiserResultats();
    }

    // Envoyer l'image à Flask
    async function lancerRecherche() {

        if (!image) {
            setError("Sélectionnez une image d'abord.");
            return;
        }

        try {
            setLoading(true);
            reinitialiserResultats();

            const data = await rechercherParImage(image, { topK: 5 });

            setResults(data.results);
            setMessage(data.message);
            setSearched(true);

        } catch (err) {
            setError(err.message);

        } finally {
            setLoading(false);
        }
    }

    return (
        <main className="ai-page">

            <div className="ai-heading">
                <span className="ai-label">
                    RECHERCHE INTELLIGENTE
                </span>

                <h1>Trouvez votre voiture par image</h1>

                <p>
                    Importez une photo et notre moteur IA recherchera
                    les voitures visuellement similaires.
                </p>
            </div>

            <section className="ai-upload">

                <ImageIcon size={42} />

                <h2>Importer une image</h2>

                <p>
                    Choisissez une photo de voiture depuis votre appareil.
                </p>

                <label className="upload-button">
                    <Upload size={18} />
                    {image ? "Remplacer l'image" : "Choisir une image"}

                    <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        hidden
                        onChange={choisirImage}
                    />
                </label>

                {preview && (
                    <div className="ai-preview">
                        <img src={preview} alt="Voiture sélectionnée" />
                        <p>{image.name}</p>

                        <button
                            type="button"
                            className="ai-cancel-button"
                            onClick={annulerImage}
                            disabled={loading}
                        >
                            <X size={16} />
                            Annuler
                        </button>
                    </div>
                )}

                <button
                    className="ai-search-button"
                    onClick={lancerRecherche}
                    disabled={!image || loading}
                >
                    <Search size={18} />

                    {loading ? "Analyse en cours..." : "Rechercher"}
                </button>

                {error && (
                    <p className="error-message">{error}</p>
                )}

            </section>

            {searched && results.length === 0 && (
                <p className="ai-empty">
                    {message || "Aucune voiture similaire trouvée."}
                </p>
            )}

            {results.length > 0 && (
                <section className="ai-results">

                    <h2>Voitures similaires</h2>

                    <div className="car-grid">

                        {results.map((car) => (
                            <article className="car-card" key={car.filename}>

                                <img
                                    src={obtenirImage(car.image_url)}
                                    alt={car.name}
                                />

                                <div className="car-card-info">

                                    <h3>{car.name}</h3>

                                    {car.brand && (
                                        <p>Marque : {car.brand}</p>
                                    )}

                                    {car.price !== null && (
                                        <p className="ai-price">
                                            {car.price.toLocaleString("fr-FR")} DH
                                        </p>
                                    )}

                                    <p>
                                        Similarité : {car.similarity_percent.toFixed(2)}%
                                    </p>

                                    <div className="ai-score-bar">
                                        <div
                                            className="ai-score-fill"
                                            style={{ width: `${Math.min(car.similarity_percent, 100)}%` }}
                                        />
                                    </div>

                                </div>

                            </article>
                        ))}

                    </div>

                </section>
            )}

        </main>
    );
}