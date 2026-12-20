
import { useMemo, useState } from "react";
import {
    Link,
    useParams,
    useSearchParams
} from "react-router-dom";

import {
    ArrowUpRight,
    ArrowRight,
    ChevronRight,
    ArrowLeft,
    Search,
    X,
    Package,
    Layers
} from "lucide-react";

import {
    motion,
    useReducedMotion
} from "framer-motion";

import PageTransition from "../components/common/PageTransition";

import { productCategories } from "../data/productCategories";

import {
    slugify,
    subcategoryImages,
    getCategoryProducts
} from "../data/catalogue";

import "./CategoryPage.css";

/* =========================================
   CUSTOM COLLECTION PLACEHOLDER
========================================= */

function CollectionGraphic({ type }) {
    return (
        <svg
            viewBox="0 0 280 180"
            className="sc-collection-art"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <g opacity=".10" strokeWidth="0.7">
                {Array.from({ length: 10 }, (_, i) => (
                    <path
                        key={`h-${i}`}
                        d={`M0 ${i * 20}H280`}
                    />
                ))}

                {Array.from({ length: 15 }, (_, i) => (
                    <path
                        key={`v-${i}`}
                        d={`M${i * 20} 0V180`}
                    />
                ))}
            </g>

            {type === "swings" ? (
                <g>
                    <path d="M30 150L65 25H215L250 150" />
                    <path d="M100 25V110M135 25V110" />
                    <path d="M165 25V110M200 25V110" />
                    <rect
                        x="92"
                        y="110"
                        width="51"
                        height="8"
                        rx="3"
                    />
                    <rect
                        x="157"
                        y="110"
                        width="51"
                        height="8"
                        rx="3"
                    />
                </g>
            ) : type === "slides" ? (
                <g>
                    <path d="M40 150V30H110" />
                    <path d="M65 30V150M40 50H65M40 75H65M40 100H65M40 125H65" />
                    <path d="M110 30C200 30 150 150 250 150" />
                    <path d="M110 43C185 43 145 163 250 163" />
                </g>
            ) : type === "climbers" ? (
                <g>
                    <path d="M30 150L140 20L250 150Z" />
                    <path d="M70 105H210M105 63H175" />
                    <path d="M30 150L175 63M250 150L105 63" />
                    <path d="M90 150L140 20L190 150" />
                </g>
            ) : type === "see-saws" ? (
                <g>
                    <path d="M120 150L140 85L160 150Z" />
                    <path d="M30 55L250 115" strokeWidth="5" />
                    <path d="M50 60V35H75V67M205 102V77H230V109" />
                    <path d="M20 150H260" />
                </g>
            ) : type === "merry-go-rounds" ? (
                <g>
                    <ellipse
                        cx="140"
                        cy="125"
                        rx="105"
                        ry="35"
                    />
                    <path d="M140 125V25M55 105V55H105V115M175 115V55H225V105" />
                    <ellipse
                        cx="140"
                        cy="55"
                        rx="85"
                        ry="25"
                    />
                </g>
            ) : type.includes("flooring") ||
                type.includes("tiles") ||
                type.includes("surfaces") ? (
                <g>
                    <path d="M25 75L140 20L255 75L140 130Z" />
                    <path d="M25 75V100L140 155L255 100V75" />
                    <path d="M140 130V155M65 55L180 110M100 38L215 93" />
                    <path d="M65 95L180 40M100 110L215 55" />
                </g>
            ) : (
                <g>
                    <path d="M35 145V55L85 15L135 55V145" />
                    <path d="M35 55H135M45 70H125V95H45Z" />
                    <path d="M135 75C205 75 170 145 255 145" />
                    <path d="M65 95V145M85 95V145" />
                    <path d="M65 110H85M65 125H85" />
                </g>
            )}

            <path
                d="M15 170H265"
                strokeDasharray="4 5"
                opacity=".5"
            />
        </svg>
    );
}

/* =========================================
   SUBCATEGORY CARD
========================================= */

function SubcategoryCard({
    name,
    index,
    count,
    onSelect,
    reduced
}) {
    const slug = slugify(name);
    const image = subcategoryImages[slug];

    return (
        <motion.article
            className="sc-subcard"
            initial={
                reduced
                    ? false
                    : { opacity: 0, y: 24 }
            }
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.12 }}
            transition={{
                duration: 0.55,
                delay: reduced ? 0 : (index % 3) * 0.09
            }}
        >
            <button
                type="button"
                className="sc-subcard-button"
                onClick={() => onSelect(slug)}
            >
                <div className="sc-subcard-visual">
                    <span className="sc-card-number">
                        {String(index + 1).padStart(2, "0")}
                    </span>

                    {image ? (
                        <img
                            src={image}
                            alt={name}
                            loading="lazy"
                        />
                    ) : (
                        <CollectionGraphic type={slug} />
                    )}

                    <span className="sc-card-arrow">
                        <ArrowUpRight size={21} />
                    </span>
                </div>

                <div className="sc-subcard-body">
                    <h3>{name}</h3>

                    <span>
                        {count
                            ? `${count} ${
                                  count === 1
                                      ? "model"
                                      : "models"
                              }`
                            : "Explore collection"}
                    </span>
                </div>
            </button>
        </motion.article>
    );
}

/* =========================================
   PRODUCT CARD
========================================= */

function ProductCard({ product, reduced }) {
    return (
        <motion.article
            className="sc-product-card"
            initial={
                reduced
                    ? false
                    : { opacity: 0, y: 20 }
            }
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
        >
            <Link
                className="sc-product-image"
                to={`/products/${product.category}/${product.slug}`}
                aria-label={`View ${product.name}`}
>

                {product.image ? (
                    <img
                        src={product.image}
                        alt={product.name}
                        loading="lazy"
                    />
                ) : (
                    <CollectionGraphic
                        type={product.subcategory}
                    />
                )}

            

            </Link><div className="sc-product-body"><div className="spi-tags">{product.tags?.map(x=><b key={x}>{x}</b>)}</div>

                <span className="sc-product-code">
                    {product.code || "SPI COLLECTION"}
                </span>

                <h3>{product.name}</h3>

                <p>{product.description}</p>

                <Link
    to={`/products/${product.category}/${product.slug}`}
    className="sc-product-enquire"
>
    View Product Details
    <ArrowUpRight size={17} />
</Link>

            </div>
        </motion.article>
    );
}

/* =========================================
   CATEGORY PAGE
========================================= */

import CatalogueGate from '../live/CatalogueGate'
export default function CategoryPage(){return <CatalogueGate><LoadedCategory/></CatalogueGate>}
function LoadedCategory() {

    const params = useParams();
    const reduced = useReducedMotion();

    const [searchParams, setSearchParams] =
        useSearchParams();

    const [search, setSearch] = useState("");
    const [sort, setSort] = useState("default");

    const categorySlug =
        params.category ||
        params.categorySlug ||
        params.slug ||
        params.id;

    const category = productCategories.find(
        (item) => item.slug === categorySlug
    );

    const requestedSubcategory =
        searchParams.get("collection") || "";

    const selectedSubcategory =
        category?.subcategories.find(
            (item) =>
                (category.subSlugs?.[item] || slugify(item)) === requestedSubcategory
        ) || "";

    const activeSlug = selectedSubcategory
        ? (category.subSlugs?.[selectedSubcategory] || slugify(selectedSubcategory))
        : "";

    const products = useMemo(
        () => getCategoryProducts(categorySlug),
        [categorySlug]
    );

    const filteredProducts = (() => {

        const term = search.trim().toLowerCase();

        let result = products.filter((product) => {

            const categoryMatch =
                !activeSlug ||
                product.subcategory === activeSlug;

            const searchMatch = [
                product.name,
                product.code,
                product.description,
                product.subcategory
            ]
                .join(" ")
                .toLowerCase()
                .includes(term);

            return categoryMatch && searchMatch;
        });

        if (sort === "name-asc") {
            result = [...result].sort(
                (a, b) => a.name.localeCompare(b.name)
            );
        }

        if (sort === "name-desc") {
            result = [...result].sort(
                (a, b) => b.name.localeCompare(a.name)
            );
        }

        return result;

    })();

    const selectCollection = (slug) => {

        setSearch("");

        const nextParams =
            new URLSearchParams(searchParams);

        if (slug) {
            nextParams.set("collection", slug);
        } else {
            nextParams.delete("collection");
        }

        setSearchParams(nextParams);
    };

    if (!category) {
        return (
            <main className="sc-page sc-not-found">

                <Package size={48} />

                <h1>Collection not found.</h1>

                <p>
                    Explore our available product collections.
                </p>

                <Link
                    to="/products"
                    className="sc-back-button"
                >
                    <ArrowLeft size={18} />
                    Back to products
                </Link>

            </main>
        );
    }

    return (
        <>
            <PageTransition />

            <main className="sc-page">

                {/* CATEGORY HERO */}

                <section className="sc-hero">

                    <div className="sc-wrap">

                        <nav
                            className="sc-breadcrumb"
                            aria-label="Breadcrumb"
                        >
                            <Link to="/">Home</Link>

                            <ChevronRight size={14} />

                            <Link to="/products">
                                Products
                            </Link>

                            <ChevronRight size={14} />

                            {selectedSubcategory ? (
                                <>
                                    <Link
                                        to={`/products/${category.slug}`}
                                    >
                                        {category.name}
                                    </Link>

                                    <ChevronRight size={14} />

                                    <span aria-current="page">
                                        {selectedSubcategory}
                                    </span>
                                </>
                            ) : (
                                <span aria-current="page">
                                    {category.name}
                                </span>
                            )}
                        </nav>

                        <div className="sc-hero-grid">

                            <motion.div
                                initial={
                                    reduced
                                        ? false
                                        : { opacity: 0, x: -25 }
                                }
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ duration: 0.6 }}
                            >
                                <p className="sc-kicker">
                                    {category.number} /
                                    {" "}SPI COLLECTION
                                </p>

                                <h1>
                                    {selectedSubcategory ||
                                        category.name}
                                    <em>.</em>
                                </h1>

                                <p className="sc-hero-description">
                                    {category.description}
                                </p>

                                <Link
                                    to="/contact"
                                    className="sc-hero-link"
                                >
                                    Discuss your requirements
                                    <ArrowUpRight size={18} />
                                </Link>

                            </motion.div>

                            <motion.div
                                className="sc-hero-visual"
                                initial={
                                    reduced
                                        ? false
                                        : {
                                            opacity: 0,
                                            scale: 0.92
                                        }
                                }
                                animate={{
                                    opacity: 1,
                                    scale: 1
                                }}
                                transition={{ duration: 0.7 }}
                            >

                                <span
                                    className="sc-hero-outline"
                                    aria-hidden="true"
                                >
                                    {category.number}
                                </span>

                                {(
                                    subcategoryImages[activeSlug] ||
                                    category.image
                                ) ? (
                                    <img
                                        src={
                                            subcategoryImages[
                                                activeSlug
                                            ] || category.image
                                        }
                                        alt={
                                            selectedSubcategory ||
                                            category.name
                                        }
                                    />
                                ) : (
                                    <CollectionGraphic
                                        type={
                                            activeSlug ||
                                            category.theme
                                        }
                                    />
                                )}

                            </motion.div>

                        </div>

                        <div className="sc-hero-footer">
                            <span>
                                <strong>
                                    {String(
                                        category.subcategories.length
                                    ).padStart(2, "0")}
                                </strong>
                                {" "}Collections
                            </span>

                            <Link to="/products">
                                View all categories
                                <ArrowRight size={16} />
                            </Link>
                        </div>

                    </div>

                </section>

                {/* COLLECTION NAVIGATION */}

                <div className="sc-navigation">

                    <div className="sc-wrap sc-tabs">

                        <button
                            type="button"
                            className={
                                !activeSlug ? "is-active" : ""
                            }
                            aria-pressed={!activeSlug}
                            onClick={() => selectCollection("")}
                        >
                            <Layers size={16} />
                            All Collections
                        </button>

                        {category.subcategories.map((name) => {

                            const slug = (category.subSlugs?.[name] || slugify(name));

                            return (
                                <button
                                    type="button"
                                    key={slug}
                                    className={
                                        activeSlug === slug
                                            ? "is-active"
                                            : ""
                                    }
                                    aria-pressed={
                                        activeSlug === slug
                                    }
                                    onClick={() =>
                                        selectCollection(slug)
                                    }
                                >
                                    {name}
                                </button>
                            );
                        })}

                    </div>

                </div>

                {/* ALL SUBCATEGORIES */}

                {!activeSlug && (

                    <section className="sc-section">

                        <div className="sc-wrap">

                            <div className="sc-section-heading">

                                <div>
                                    <p className="sc-kicker">
                                        DISCOVER OUR RANGE
                                    </p>

                                    <h2>
                                        Explore the <em>Range.</em>
                                    </h2>
                                </div>

                                <p>
                                    Select a collection to
                                    discover available equipment.
                                </p>

                            </div>

                            <div className="sc-subgrid">

                                {category.subcategories.map(
                                    (name, index) => (

                                        <SubcategoryCard
                                            key={name}
                                            name={name}
                                            index={index}
                                            reduced={reduced}
                                            count={
                                                products.filter(
                                                    (product) =>
                                                        product.subcategory ===
                                                        (category.subSlugs?.[name] || slugify(name))
                                                ).length
                                            }
                                            onSelect={
                                                selectCollection
                                            }
                                        />

                                    )
                                )}

                            </div>

                        </div>

                    </section>

                )}

                {/* AVAILABLE PRODUCT MODELS */}

                <section className="sc-section sc-models">

                    <div className="sc-wrap">

                        <div className="sc-section-heading">

                            <div>
                                <p className="sc-kicker">
                                    PRODUCT COLLECTION
                                </p>

                                <h2>
                                    {selectedSubcategory
                                        ? `${selectedSubcategory}`
                                        : "Available Models"}
                                    <em>.</em>
                                </h2>
                            </div>

                        </div>

                        <div className="sc-toolbar">

                            <div className="sc-search">

                                <Search size={19} />

                                <input
                                    type="search"
                                    aria-label="Search products"
                                    placeholder="Search products..."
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
                                        <X size={17} />
                                    </button>
                                )}

                            </div>

                            <select
                                className="sc-sort"
                                aria-label="Sort products"
                                value={sort}
                                onChange={(event) =>
                                    setSort(event.target.value)
                                }
                            >
                                <option value="default">
                                    Default sorting
                                </option>

                                <option value="name-asc">
                                    Name: A–Z
                                </option>

                                <option value="name-desc">
                                    Name: Z–A
                                </option>
                            </select>

                        </div>

                        <p
                            className="sc-result-count"
                            aria-live="polite"
                        >
                            {filteredProducts.length}
                            {" "}
                            {filteredProducts.length === 1
                                ? "product"
                                : "products"}
                            {" "}available
                        </p>

                        {filteredProducts.length ? (

                            <div className="sc-product-grid">

                                {filteredProducts.map(
                                    (product) => (
                                        <ProductCard
                                            key={product.id}
                                            product={product}
                                            reduced={reduced}
                                        />
                                    )
                                )}

                            </div>

                        ) : (

                            <div className="sc-empty">

                                <Package
                                    size={44}
                                    strokeWidth={1.2}
                                />

                                <h3>
                                    {search
                                        ? "No matching products."
                                        : "Discover more options."}
                                </h3>

                                <p>
                                    {search
                                        ? "Try searching with a different product name."
                                        : "Contact us for available models and customized equipment in this collection."}
                                </p>

                                {search ? (
                                    <button
                                        type="button"
                                        className="sc-back-button"
                                        onClick={() => setSearch("")}
                                    >
                                        Clear search
                                    </button>
                                ) : (
                                    <Link
                                        to="/contact"
                                        className="sc-back-button"
                                    >
                                        Enquire now
                                        <ArrowUpRight size={18} />
                                    </Link>
                                )}

                            </div>

                        )}

                    </div>

                </section>

                {/* PROJECT ENQUIRY */}

                <section className="sc-contact">

                    <div className="sc-wrap">

                        <div className="sc-contact-inner">

                            <div>
                                <p className="sc-kicker">
                                    YOUR SPACE. OUR EXPERTISE.
                                </p>

                                <h2>
                                    Need something customized?
                                </h2>

                                <p>
                                    Tell us about your space,
                                    equipment requirements and
                                    project plans.
                                </p>
                            </div>

                            <Link to="/contact">
                                Request a quotation
                                <ArrowUpRight size={21} />
                            </Link>

                        </div>

                    </div>

                </section>

            </main>
        </>
    );
}
