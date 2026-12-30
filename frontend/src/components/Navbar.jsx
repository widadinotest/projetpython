
import { Link, NavLink } from "react-router-dom";
import { Car, Search, PlusCircle } from "lucide-react";

export default function Navbar() {
    return (
        <header className="navbar">

            <Link to="/" className="logo">
                <Car size={28} />
                <span>Auto<span className="logo-highlight">Market</span></span>
            </Link>

            <nav className="nav-links">
                <NavLink to="/">Accueil</NavLink>
                <NavLink to="/voitures">Voitures</NavLink>
                <NavLink to="/recherche-ia">
                    <Search size={16} />
                    Recherche IA
                </NavLink>
            </nav>

            <Link to="/ajouter-voiture" className="publish-button">
                <PlusCircle size={17} />
                Publier une annonce
            </Link>

        </header>
    );
}
