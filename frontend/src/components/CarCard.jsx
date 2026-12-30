import { Link } from "react-router-dom";
import { Heart, Calendar, Gauge, Fuel, Sparkles } from "lucide-react";

export default function CarCard({ voiture, onFavorite, isFavorite, onSimilar }) {

    if (!voiture) return null;

    return (
        <article className="car-card">

            <div className="car-image-container">
                <img
                    src={voiture.image}
                    alt={`${voiture.marque} ${voiture.modele}`}
                />

                <span className="car-badge">À vendre</span>

                <button
                    type="button"
                    className={`favorite-button ${isFavorite ? "active" : ""}`}
                    onClick={() => onFavorite && onFavorite(voiture.id)}
                    aria-label="Ajouter aux favoris"
                >
                    <Heart size={19} fill={isFavorite ? "currentColor" : "none"} />
                </button>
            </div>

            <div className="car-card-info">

                <div className="car-title">
                    <h3>{voiture.marque} {voiture.modele}</h3>
                    {voiture.annee && <span>{voiture.annee}</span>}
                </div>

                <p className="car-price">
                    {Number(voiture.prix).toLocaleString("fr-FR")} DH
                </p>

                <div className="car-details">
                    {voiture.annee && (
                        <span><Calendar size={15} /> {voiture.annee}</span>
                    )}

                    {voiture.kilometrage != null && (
                        <span>
                            <Gauge size={15} />
                            {Number(voiture.kilometrage).toLocaleString("fr-FR")} km
                        </span>
                    )}

                    {voiture.carburant && (
                        <span><Fuel size={15} /> {voiture.carburant}</span>
                    )}
                </div>

                {onSimilar && (
                    <button
                        type="button"
                        className="similar-button"
                        onClick={() => onSimilar(voiture)}
                    >
                        <Sparkles size={16} />
                        Voitures similaires
                    </button>
                )}

                <Link to={`/voitures/${voiture.id}`} className="details-button">
                    Voir les détails
                </Link>

            </div>

        </article>
    );
}