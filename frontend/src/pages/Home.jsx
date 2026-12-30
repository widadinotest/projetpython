
import { Link } from "react-router-dom";
import { Search, ArrowRight, Sparkles, ShieldCheck } from "lucide-react";

export default function Home() {
    return (
        <main className="home-page">

            <section className="hero">

                <div className="hero-content">

                    <span className="hero-label">
                        <Sparkles size={16} />
                        L'AUTOMOBILE, AUTREMENT
                    </span>

                    <h1>
                        Trouvez la voiture
                        <span> qui vous correspond.</span>
                    </h1>

                    <p>
                        Découvrez des véhicules, comparez les offres
                        et utilisez notre intelligence artificielle
                        pour rechercher une voiture à partir d'une photo.
                    </p>

                    <div className="hero-actions">

                        <Link to="/voitures" className="primary-button">
                            Explorer les voitures
                            <ArrowRight size={18} />
                        </Link>

                        <Link to="/recherche-ia" className="secondary-button">
                            <Search size={18} />
                            Recherche par image
                        </Link>

                    </div>

                    <div className="hero-features">
                        <span><ShieldCheck size={17} /> Recherche intelligente</span>
                        <span><Sparkles size={17} /> Expérience moderne</span>
                    </div>

                </div>

                <div className="hero-image">
                    <img
                        src="https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=1200"
                        alt="Voiture de luxe"
                    />
                </div>

            </section>

            <section className="home-intro">
                <span>EXPLOREZ NOTRE PLATEFORME</span>
                <h2>Tout pour trouver votre prochaine voiture</h2>
                <p>
                    Parcourez les annonces ou laissez notre moteur
                    intelligent trouver des voitures similaires à votre photo.
                </p>

                <div className="home-actions">

                    <Link to="/voitures" className="home-action-card">
                        <Search size={28} />
                        <h3>Catalogue automobile</h3>
                        <p>Découvrez les voitures disponibles.</p>
                        <ArrowRight />
                    </Link>

                    <Link to="/recherche-ia" className="home-action-card">
                        <Sparkles size={28} />
                        <h3>Recherche par IA</h3>
                        <p>Recherchez par image avec notre moteur ResNet50.</p>
                        <ArrowRight />
                    </Link>

                </div>
            </section>

        </main>
    );
}
