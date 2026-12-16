
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
    ArrowUpRight,
    ArrowRight,
    ChevronRight,
    Search,
    X
} from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";

import PageTransition from "../components/common/PageTransition";
import { productCategories } from "../data/productCategories";

import "./Products.css";

/* =========================================
   CUSTOM PRODUCT ILLUSTRATIONS
========================================= */

function CollectionArt({ type = "playground" }) {
    return (
        <svg
            className="sp-product-art"
            viewBox="0 0 320 220"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <g opacity="0.1" strokeWidth="1">
                {Array.from({ length: 12 }, (_, i) => (
                    <path
                        key={`h-${i}`}
                        d={`M0 ${i * 20}H320`}
                    />
                ))}
                {Array.from({ length: 17 }, (_, i) => (
                    <path
                        key={`v-${i}`}
                        d={`M${i * 20} 0V220`}
                    />
                ))}
            </g>

            {type === "playground" && (
                <g>
                    <path d="M35 190V70L85 25L135 70V190" />
                    <path d="M35 70H135M45 82H125V115H45Z" />
                    <path d="M135 95C220 95 165 190 290 190" />
                    <path d="M135 110C205 110 155 205 290 205" />
                    <path d="M65 115V190M85 115V190" />
                    <path d="M65 130H85M65 150H85M65 170H85" />
                </g>
            )}

            {type === "indoor" && (
                <g>
                    <rect x="35" y="25" width="250" height="165" rx="18" />
                    <path d="M115 25V190M205 25V190M35 105H285" />
                    <circle cx="75" cy="65" r="22" />
                    <path d="M140 55L180 85L140 95Z" />
                    <path d="M220 50H265V75H220Z" />
                    <path d="M50 130L90 165M90 130L50 165" />
                    <circle cx="155" cy="150" r="22" />
                    <path d="M220 165V130H265V165Z" />
                </g>
            )}

            {type === "fitness" && (
                <g>
                    <path d="M55 185V55H265V185M160 55V185" />
                    <path d="M55 75H265" />
                    <path d="M90 75V110M130 75V110" />
                    <circle cx="110" cy="125" r="18" />
                    <path d="M200 110V170M240 110V170" />
                    <path d="M185 170H215M225 170H255" />
                    <path d="M40 190H280" />
                </g>
            )}

            {type === "adventure" && (
                <g>
                    <path d="M25 190L160 25L295 190Z" />
                    <path d="M70 135H250M110 85H210" />
                    <path d="M25 190L210 85M295 190L110 85" />
                    <path d="M70 135L160 25L250 135" />
                    <path d="M115 190L210 85M205 190L110 85" />
                </g>
            )}

            {type === "sports" && (
                <g>
                    <path d="M210 190V38H135" />
                    <rect x="90" y="30" width="100" height="70" rx="4" />
                    <rect x="125" y="62" width="35" height="25" />
                    <ellipse cx="145" cy="100" rx="33" ry="9" />
                    <path d="M112 100L125 145H165L178 100" />
                    <path d="M128 105L160 145M160 105L128 145" />
                    <circle cx="65" cy="170" r="25" />
                    <path d="M40 170H90M65 145V195" />
                </g>
            )}

            {type === "flooring" && (
                <g>
                    <path d="M20 95L160 25L300 95L160 165Z" />
                    <path d="M20 95V120L160 190L300 120V95" />
                    <path d="M160 165V190" />
                    <path d="M65 72L205 142M110 50L250 120" />
                    <path d="M65 118L205 48M110 142L250 72" />
                    <path d="M20 110L160 180L300 110" opacity=".5" />
                </g>
            )}

            <path
                d="M15 210H305"
                strokeDasharray="4 6"
                opacity=".5"
            />
        </svg>
    );
}

/* =========================================
   CATEGORY CARD
========================================= */

function CollectionCard({ category, index, reduceMotion }) {
    return (
        <motion.article
            className={`sp-category-card sp-category-${category.theme}`}
            initial={reduceMotion ? false : {
                opacity: 0,
                y: 30
            }}
            whileInView={{
                opacity: 1,
                y: 0
            }}
            viewport={{ once: true, amount: 0.12 }}
            transition={{
                duration: 0.65,
                delay: reduceMotion ? 0 : (index % 3) * 0.1
            }}
        >
            <Link
                className="sp-category-link"
                to={`/products/${category.slug}`}
            >
                <div className="sp-category-visual">
                    <span className="sp-category-number">
                        {category.number}
                    </span>

                    {category.image ? (
                        <img
                            src={category.image}
                            alt={category.name}
                            loading="lazy"
                        />
                    ) : (
                        <CollectionArt type={category.theme} />
                    )}

                    <div className="sp-category-arrow">
                        <ArrowUpRight size={24} />
                    </div>
                </div>

                <div className="sp-category-body">
                    <p className="sp-category-label">
                        SPI COLLECTION / {category.number}
                    </p>

                    <h2>{category.name}</h2>

                    <p className="sp-category-description">
                        {category.description}
                    </p>

                    <div className="sp-category-tags">
                        {category.subcategories
                            .slice(0, 3)
                            .map((subcategory) => (
                                <span key={subcategory}>
                                    {subcategory}
                                </span>
                            ))}
                    </div>

                    <span className="sp-explore-link">
                        Explore collection
                        <ArrowRight size={17} />
                    </span>
                </div>
            </Link>
        </motion.article>
    );
}

/* =========================================
   PRODUCTS PAGE
========================================= */

export default function Products() {
    const [search, setSearch] = useState("");
    const reduceMotion = useReducedMotion();

    const filteredCategories = useMemo(() => {
        const term = search.trim().toLowerCase();

        if (!term) return productCategories;

        return productCategories.filter((category) =>
            [
                category.name,
                category.description,
                ...category.subcategories
            ]
                .join(" ")
                .toLowerCase()
                .includes(term)
        );
    }, [search]);

    return (
        <>
            <PageTransition />

            <main className="sp-products-page">

                {/* PAGE BANNER */}

                <section className="sp-products-hero">
                    <div className="sp-products-wrap">

                        <nav
                            className="sp-breadcrumb"
                            aria-label="Breadcrumb"
                        >
                            <Link to="/">Home</Link>
                            <ChevronRight size={14} />
                            <span aria-current="page">
                                Products
                            </span>
                        </nav>

                        <div className="sp-products-hero-grid">

                            <motion.div
                                initial={reduceMotion ? false : {
                                    opacity: 0,
                                    y: 25
                                }}
                                animate={{
                                    opacity: 1,
                                    y: 0
                                }}
                                transition={{ duration: 0.7 }}
                            >
                                <p className="sp-products-kicker">
                                    DESIGNED FOR EVERY SPACE
                                </p>

                                <h1>
                                    Explore Our
                                    <br />
                                    <em>Collections.</em>
                                </h1>

                                <p className="sp-products-intro">
                                    Discover a complete range of
                                    playground, fitness, sports
                                    and recreational equipment.
                                </p>
                            </motion.div>

                            <motion.div
                                className="sp-hero-illustration"
                                initial={reduceMotion ? false : {
                                    opacity: 0,
                                    scale: 0.9
                                }}
                                animate={{
                                    opacity: 1,
                                    scale: 1
                                }}
                                transition={{ duration: 0.8 }}
                            >
                                <CollectionArt type="playground" />

                                <span>
                                    DESIGNED. ENGINEERED. BUILT.
                                </span>
                            </motion.div>

                        </div>

                        <div className="sp-products-hero-bottom">
                            <span>
                                <strong>06</strong> Collections
                            </span>

                            <span>
                                Manufacturing since 2005
                            </span>
                        </div>

                    </div>
                </section>

                {/* PRODUCT COLLECTIONS */}

                <section className="sp-collections">
                    <div className="sp-products-wrap">

                        <div className="sp-collections-heading">

                            <div>
                                <p className="sp-products-kicker">
                                    DISCOVER OUR RANGE
                                </p>

                                <h2>
                                    Find Your Perfect
                                    <br />
                                    <em>Play Space.</em>
                                </h2>
                            </div>

                            <div className="sp-category-search">

                                <Search size={21} />

                                <input
                                    type="search"
                                    aria-label="Search product collections"
                                    placeholder="Find a collection..."
                                    value={search}
                                    onChange={(event) =>
                                        setSearch(event.target.value)
                                    }
                                />

                                {search && (
                                    <button
                                        type="button"
                                        aria-label="Clear search"
                                        onClick={() => setSearch("")}
                                    >
                                        <X size={18} />
                                    </button>
                                )}

                            </div>

                        </div>

                        <div
                            className="sp-results-count"
                            aria-live="polite"
                        >
                            {filteredCategories.length}
                            {" "}
                            collections available
                        </div>

                        {filteredCategories.length ? (

                            <div
                                className={`sp-collections-grid ${
                                    search.trim()
                                        ? "is-filtered"
                                        : ""
                                }`}
                            >
                                {filteredCategories.map(
                                    (category, index) => (
                                        <CollectionCard
                                            key={category.id}
                                            category={category}
                                            index={index}
                                            reduceMotion={reduceMotion}
                                        />
                                    )
                                )}
                            </div>

                        ) : (

                            <div className="sp-no-results">
                                <Search size={36} />

                                <h3>No collections found.</h3>

                                <p>
                                    Try a different product or
                                    category name.
                                </p>

                                <button
                                    type="button"
                                    onClick={() => setSearch("")}
                                >
                                    Clear search
                                </button>
                            </div>

                        )}

                    </div>
                </section>

                {/* PROJECT ENQUIRY CTA */}

                <section className="sp-products-contact">
                    <div className="sp-products-wrap">

                        <div className="sp-products-contact-inner">

                            <div>
                                <p className="sp-products-kicker">
                                    LET'S BUILD TOGETHER
                                </p>

                                <h2>
                                    Not sure what
                                    <br />
                                    to choose?
                                </h2>

                                <p>
                                    Let us help you find the right
                                    equipment for your available
                                    space and project requirements.
                                </p>
                            </div>

                            <Link
                                to="/contact"
                                className="sp-products-contact-btn"
                            >
                                Discuss your project
                                <ArrowUpRight size={21} />
                            </Link>

                            <div className="sp-contact-decoration">
                                <CollectionArt type="playground" />
                            </div>

                        </div>

                    </div>
                </section>

            </main>
        </>
    );
}
