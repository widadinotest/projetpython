import { useEffect, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import CarCard from "../components/CarCard";
import {
    listerVoitures,
    listerMarques,
    rechercherParImage,
    obtenirImage
} from "../services/api";

const PAR_PAGE = 12;

export default function Cars() {

    // Champs des filtres (affichés tout de suite)
    const [recherche, setRecherche] = useState("");
    const [marque, setMarque] = useState("Toutes");
    const [prixMax, setPrixMax] = useState(500000);
    const [tri, setTri] = useState("defaut");

    // Filtres réellement envoyés au serveur (après une courte pause)
    const [filtres, setFiltres] = useState({
        recherche: "",
        marque: "Toutes",
        prixMax: 500000,
        tri: "defaut"
    });

    const [marques, setMarques] = useState([]);
    const [voitures, setVoitures] = useState([]);
    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(1);
    const [pages, setPages] = useState(1);
    const [chargement, setChargement] = useState(true);
    const [erreur, setErreur] = useState("");

    const [favoris, setFavoris] = useState([]);

    // Fenêtre "voitures similaires"
    const [voitureChoisie, setVoitureChoisie] = useState(null);
    const [similaires, setSimilaires] = useState([]);
    const [messageSim, setMessageSim] = useState("");
    const [erreurSim, setErreurSim] = useState("");
    const [chargementSim, setChargementSim] = useState(false);

    // Charger la liste des marques une seule fois
    useEffect(() => {
        listerMarques()
            .then(setMarques)
            .catch(() => setMarques([]));
    }, []);

    // Attendre 300 ms après la dernière modification avant de chercher
    useEffect(() => {
        const minuteur = setTimeout(() => {
            setFiltres({ recherche, marque, prixMax, tri });
            setPage(1);
        }, 300);

        return () => clearTimeout(minuteur);
    }, [recherche, marque, prixMax, tri]);

    // Charger les voitures depuis Flask
    useEffect(() => {
        let annule = false;

        setChargement(true);
        setErreur("");

        listerVoitures({ page, parPage: PAR_PAGE, ...filtres })
            .then((data) => {
                if (annule) return;
                setVoitures(data.results);
                setTotal(data.total);
                setPages(data.pages);
            })
            .catch((err) => {
                if (!annule) setErreur(err.message);
            })
            .finally(() => {
                if (!annule) setChargement(false);
            });

        return () => {
            annule = true;
        };
    }, [page, filtres]);

    function changerPage(nouvellePage) {
        setPage(nouvellePage);
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function gererFavori(id) {
        setFavoris((anciens) =>
            anciens.includes(id)
                ? anciens.filter((favori) => favori !== id)
                : [...anciens, id]
        );
    }

    function reinitialiserFiltres() {
        setRecherche("");
        setMarque("Toutes");
        setPrixMax(500000);
        setTri("defaut");
    }

    // Envoyer la photo de la voiture au moteur IA
    async function chercherSimilaires(voiture) {

        setVoitureChoisie(voiture);
        setSimilaires([]);
        setMessageSim("");
        setErreurSim("");
        setChargementSim(true);

        try {
            const reponse = await fetch(voiture.image);

            if (!reponse.ok) {
                throw new Error("Image de la voiture introuvable.");
            }

            const blob = await reponse.blob();

            const fichier = new File(
                [blob],
                "voiture.png",
                { type: blob.type || "image/png" }
            );

            const data = await rechercherParImage(fichier, { topK: 5 });

            // On retire la voiture elle-même des résultats
            const autres = data.results
                .filter((car) => car.filename !== voiture.filename)
                .slice(0, 4);

            setSimilaires(autres);
            setMessageSim(data.message);

        } catch (err) {
            setErreurSim(err.message || "Impossible de charger les voitures similaires.");

        } finally {
            setChargementSim(false);
        }
    }

    function fermerFenetre() {
        setVoitureChoisie(null);
        setSimilaires([]);
        setErreurSim("");
    }

    return (
        <main className="catalog-page">

            <div className="catalog-heading">
                <span>NOTRE COLLECTION</span>
                <h1>Découvrez nos voitures</h1>
                <p>Explorez les véhicules et trouvez celui qui vous convient.</p>
            </div>

            <section className="filters">

                <div className="search-input">
                    <Search size={19} />

                    <input
                        type="text"
                        placeholder="Rechercher une marque ou un modèle..."
                        value={recherche}
                        onChange={(e) => setRecherche(e.target.value)}
                    />
                </div>

                <div className="filter-group">
                    <SlidersHorizontal size={19} />

                    <select
                        value={marque}
                        onChange={(e) => setMarque(e.target.value)}
                    >
                        <option value="Toutes">Toutes les marques</option>

                        {marques.map((nom) => (
                            <option key={nom} value={nom}>{nom}</option>
                        ))}
                    </select>
                </div>

                <div className="price-filter">
                    <label>
                        Prix maximum : {prixMax.toLocaleString("fr-FR")} DH
                    </label>

                    <input
                        type="range"
                        min="100000"
                        max="500000"
                        step="10000"
                        value={prixMax}
                        onChange={(e) => setPrixMax(Number(e.target.value))}
                    />
                </div>

            </section>

            <div className="catalog-results-heading">
                <h2>Voitures disponibles</h2>

                <div className="catalog-tools">
                    <select
                        className="sort-select"
                        value={tri}
                        onChange={(e) => setTri(e.target.value)}
                    >
                        <option value="defaut">Trier par</option>
                        <option value="prix-asc">Prix croissant</option>
                        <option value="prix-desc">Prix décroissant</option>
                        <option value="annee-desc">Plus récentes</option>
                        <option value="nom">Nom (A à Z)</option>
                    </select>

                    <span>{total.toLocaleString("fr-FR")} résultat(s)</span>
                </div>
            </div>

            {erreur && <p className="error-message">{erreur}</p>}

            {chargement && voitures.length === 0 && !erreur && (
                <p className="modal-message">Chargement...</p>
            )}

            <section
                className="car-grid"
                style={{ opacity: chargement ? 0.6 : 1 }}
            >

                {voitures.map((voiture) => (
                    <CarCard
                        key={voiture.id}
                        voiture={voiture}
                        onFavorite={gererFavori}
                        isFavorite={favoris.includes(voiture.id)}
                        onSimilar={chercherSimilaires}
                    />
                ))}

                {!chargement && !erreur && voitures.length === 0 && (
                    <div className="empty-state">
                        <p>Aucune voiture ne correspond à votre recherche.</p>

                        <button
                            type="button"
                            className="reset-button"
                            onClick={reinitialiserFiltres}
                        >
                            Réinitialiser les filtres
                        </button>
                    </div>
                )}

            </section>

            {pages > 1 && (
                <nav className="pagination">
                    <button
                        type="button"
                        onClick={() => changerPage(page - 1)}
                        disabled={page <= 1 || chargement}
                    >
                        Précédent
                    </button>

                    <span>Page {page} sur {pages}</span>

                    <button
                        type="button"
                        onClick={() => changerPage(page + 1)}
                        disabled={page >= pages || chargement}
                    >
                        Suivant
                    </button>
                </nav>
            )}

            {voitureChoisie && (
                <div className="modal-overlay" onClick={fermerFenetre}>

                    <div
                        className="modal"
                        onClick={(e) => e.stopPropagation()}
                    >

                        <button
                            type="button"
                            className="modal-close"
                            onClick={fermerFenetre}
                            aria-label="Fermer"
                        >
                            <X size={18} />
                        </button>

                        <div className="modal-source">
                            <img
                                src={voitureChoisie.image}
                                alt={voitureChoisie.nom}
                            />

                            <div>
                                <h2>Voitures similaires</h2>
                                <p>à {voitureChoisie.nom}</p>
                            </div>
                        </div>

                        {chargementSim && (
                            <p className="modal-message">Analyse en cours...</p>
                        )}

                        {erreurSim && (
                            <p className="error-message">{erreurSim}</p>
                        )}

                        {!chargementSim && !erreurSim && similaires.length === 0 && (
                            <p className="modal-message">
                                {messageSim || "Aucune voiture similaire trouvée."}
                            </p>
                        )}

                        {similaires.length > 0 && (
                            <div className="car-grid">

                                {similaires.map((car) => (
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
                        )}

                    </div>

                </div>
            )}

        </main>
    );
}