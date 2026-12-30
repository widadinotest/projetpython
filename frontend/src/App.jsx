import { Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

import Home from "./pages/Home";
import Cars from "./pages/Cars";
import AISearch from "./pages/AISearch";

import "./App.css";

function App() {
    return (
        <>
            <Navbar />

            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/voitures" element={<Cars />} />
                <Route path="/recherche-ia" element={<AISearch />} />
            </Routes>

            <Footer />
        </>
    );
}

export default App;