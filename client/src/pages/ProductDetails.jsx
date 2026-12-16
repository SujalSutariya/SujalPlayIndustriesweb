
import { useState, useEffect } from "react";
import {
    Link,
    useParams
} from "react-router-dom";

import {
    ArrowUpRight,
    ArrowRight,
    ArrowLeft,
    ChevronRight,
    ChevronLeft,
    Maximize2,
    Minus,
    Plus,
    X,
    Package,
    Download,
    Check,
    ClipboardList,
    MessageCircle
} from "lucide-react";

import { motion, useReducedMotion } from "framer-motion";

import PageTransition from "../components/common/PageTransition";

import { productCategories } from "../data/productCategories";

import {
    catalogue,
    slugify
} from "../data/catalogue";

import { addEnquiryItem } from "../utils/enquiry";
import { getWhatsAppURL } from "../config/company";

import "./ProductDetails.css";

/*
   Enter your actual WhatsApp number here.

   Format:
   91 + ten-digit mobile number
   No spaces or plus symbol.

   We will centralize this configuration later.
*/




/* =========================================
   IMAGE GALLERY
========================================= */

function ProductGallery({ images, name }) {

    const [active, setActive] = useState(0);
    const [zoom, setZoom] = useState(false);

    const changeImage = (direction) => {

        setActive((current) =>
            (current + direction + images.length)
            % images.length
        );
    };

    useEffect(() => {

        if (!zoom) return;

        const previousOverflow =
            document.body.style.overflow;

        document.body.style.overflow = "hidden";

        const handleKey = (event) => {

            if (event.key === "Escape") {
                setZoom(false);
            }

            if (event.key === "ArrowRight") {
                setActive((current) =>
                    (current + 1) % images.length
                );
            }

            if (event.key === "ArrowLeft") {
                setActive((current) =>
                    (current - 1 + images.length)
                    % images.length
                );
            }
        };

        window.addEventListener("keydown", handleKey);

        return () => {

            document.body.style.overflow =
                previousOverflow;

            window.removeEventListener(
                "keydown",
                handleKey
            );
        };

    }, [zoom, images.length]);

    if (!images.length) {

        return (
            <div className="spd-gallery-empty">
                <Package size={65} strokeWidth={1} />
                <p>Product image unavailable</p>
            </div>
        );
    }

    return (
        <div className="spd-gallery">

            <div className="spd-main-image">

                <span className="spd-image-label">
                    SPI / PRODUCT COLLECTION
                </span>

                <button
                    type="button"
                    className="spd-image-preview"
                    onClick={() => setZoom(true)}
                    aria-label="Enlarge product image"
                >
                    <img
                        src={images[active]}
                        alt={`${name} - view ${active + 1}`}
                    />
                </button>

                {images.length > 1 && (
                    <>
                        <button
                            className="spd-gallery-arrow is-prev"
                            type="button"
                            aria-label="Previous image"
                            onClick={() => changeImage(-1)}
                        >
                            <ChevronLeft size={22} />
                        </button>

                        <button
                            className="spd-gallery-arrow is-next"
                            type="button"
                            aria-label="Next image"
                            onClick={() => changeImage(1)}
                        >
                            <ChevronRight size={22} />
                        </button>
                    </>
                )}

                <div className="spd-gallery-bottom">

                    <span>
                        {String(active + 1).padStart(2, "0")}
                        {" / "}
                        {String(images.length).padStart(2, "0")}
                    </span>

                    <button
                        type="button"
                        onClick={() => setZoom(true)}
                        aria-label="View full-size photograph"
                    >
                        <Maximize2 size={20} />
                    </button>

                </div>

            </div>

            {images.length > 1 && (

                <div className="spd-thumbnails">

                    {images.map((image, index) => (

                        <button
                            key={`${image}-${index}`}
                            type="button"
                            aria-label={`View image ${index + 1}`}
                            aria-pressed={active === index}
                            className={
                                active === index
                                    ? "is-active"
                                    : ""
                            }
                            onClick={() => setActive(index)}
                        >
                            <img
                                src={image}
                                alt={`${name} thumbnail ${index + 1}`}
                                loading="lazy"
                            />
                        </button>

                    ))}

                </div>
            )}

            {zoom && (

                <div
                    className="spd-lightbox"
                    role="dialog"
                    aria-modal="true"
                    aria-label="Full-size product photograph"
                    onClick={() => setZoom(false)}
                >

                    <button
                        type="button"
                        autoFocus
                        className="spd-lightbox-close"
                        aria-label="Close image preview"
                        onClick={() => setZoom(false)}
                    >
                        <X size={28} />
                    </button>

                    <img
                        src={images[active]}
                        alt={name}
                        onClick={(event) =>
                            event.stopPropagation()
                        }
                    />

                    {images.length > 1 && (
                        <>
                            <button
                                type="button"
                                className="spd-lightbox-arrow is-prev"
                                aria-label="Previous image"
                                onClick={(event) => {
                                    event.stopPropagation();
                                    changeImage(-1);
                                }}
                            >
                                <ChevronLeft size={28} />
                            </button>

                            <button
                                type="button"
                                className="spd-lightbox-arrow is-next"
                                aria-label="Next image"
                                onClick={(event) => {
                                    event.stopPropagation();
                                    changeImage(1);
                                }}
                            >
                                <ChevronRight size={28} />
                            </button>
                        </>
                    )}

                </div>
            )}

        </div>
    );
}


/* =========================================
   RELATED PRODUCT CARD
========================================= */

function RelatedProduct({ product }) {

    return (
        <Link
            className="spd-related-card"
            to={`/products/${product.category}/${product.slug}`}
        >

            <div className="spd-related-image">

                {product.image ? (
                    <img
                        src={product.image}
                        alt={product.name}
                        loading="lazy"
                    />
                ) : (
                    <Package size={48} strokeWidth={1} />
                )}

                <span>
                    <ArrowUpRight size={20} />
                </span>

            </div>

            <div className="spd-related-body">

                {product.code && (
                    <p>{product.code}</p>
                )}

                <h3>{product.name}</h3>

                <span>
                    View product
                    <ArrowRight size={16} />
                </span>

            </div>

        </Link>
    );
}


/* =========================================
   PRODUCT CONTENT
========================================= */

function ProductContent({ product, category }) {

    const reduced = useReducedMotion();

    const [quantity, setQuantity] = useState(1);

    const [activeTab, setActiveTab] =
        useState("description");

    const [added, setAdded] = useState(false);

    const [storageError, setStorageError] =
        useState("");

    const images = [
        ...new Set([
            product.image,
            ...(product.images || [])
        ].filter(Boolean))
    ];

    const specifications = Object.entries(
        product.specifications || {}
    ).filter(([, value]) =>
        value !== null &&
        value !== undefined &&
        String(value).trim() !== ""
    );

    const subcategoryName =
        category.subcategories.find(
            (name) =>
                slugify(name) === product.subcategory
        ) || "";

    const documents = [
        {
            name: "Technical Drawing",
            url: product.technicalDrawing
        },
        {
            name: "Product Brochure",
            url: product.brochure
        }
    ].filter((document) => document.url);

    const related = catalogue
        .filter((item) =>
            item.published &&
            item.id !== product.id &&
            item.category === product.category
        )
        .sort((a, b) =>
            Number(b.subcategory === product.subcategory) -
            Number(a.subcategory === product.subcategory)
        )
        .slice(0, 4);

    const contactURL = `/contact?${new URLSearchParams({
        product: product.name,
        code: product.code || "",
        quantity: String(quantity)
    }).toString()
        }`;

    const whatsappMessage = [
        "Hello Sujal Play Industries!",
        "",
        "I would like to request a quotation for:",
        "",
        `Product: ${product.name}`,
        product.code
            ? `Product Code: ${product.code}`
            : "",
        `Quantity: ${quantity}`,
        "",
        "Please share the pricing and further details.",
        "",
        `Product Link: ${window.location.href}`
    ].filter(Boolean).join("\n");

    const whatsappURL = getWhatsAppURL(whatsappMessage);

    const validWhatsAppNumber = Boolean(whatsappURL);


    /* Temporary browser-based enquiry list */

    const addToEnquiry = () => {
        try {
            addEnquiryItem(product, quantity);

            setStorageError("");
            setAdded(true);

        } catch {
            setStorageError(
                "Unable to save your selection. Please use Request Quotation."
            );
        }
    };

    useEffect(() => {
        if (!added) return;

        const timeout = setTimeout(
            () => setAdded(false),
            2500
        );

        return () => clearTimeout(timeout);

    }, [added]);


    return (
        <>
            <PageTransition />

            <main className="spd-page">

                {/* COMPACT PRODUCT BANNER */}

                <section className="spd-banner">

                    <div className="spd-wrap">

                        <nav
                            className="spd-breadcrumb"
                            aria-label="Breadcrumb"
                        >
                            <Link to="/">Home</Link>

                            <ChevronRight size={13} />

                            <Link to="/products">
                                Products
                            </Link>

                            <ChevronRight size={13} />

                            <Link
                                to={`/products/${category.slug}`}
                            >
                                {category.name}
                            </Link>

                            {subcategoryName && (
                                <>
                                    <ChevronRight size={13} />

                                    <Link
                                        to={`/products/${category.slug}?collection=${product.subcategory}`}
                                    >
                                        {subcategoryName}
                                    </Link>
                                </>
                            )}

                            <ChevronRight size={13} />

                            <span aria-current="page">
                                {product.name}
                            </span>
                        </nav>

                        <div className="spd-banner-content">

                            <h1>Product Overview<em>.</em></h1>

                            <Link
                                to={`/products/${category.slug}`}
                            >
                                <ArrowLeft size={16} />
                                Back to collection
                            </Link>

                        </div>

                    </div>

                </section>


                {/* MAIN PRODUCT CONTENT */}

                <section className="spd-main-section">

                    <div className="spd-wrap spd-main-grid">

                        <motion.div
                            initial={
                                reduced
                                    ? false
                                    : { opacity: 0, y: 20 }
                            }
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: .6 }}
                        >

                            <ProductGallery
                                images={images}
                                name={product.name}
                            />

                        </motion.div>

                        <motion.div
                            className="spd-info"
                            initial={
                                reduced
                                    ? false
                                    : { opacity: 0, y: 20 }
                            }
                            animate={{ opacity: 1, y: 0 }}
                            transition={{
                                duration: .6,
                                delay: reduced ? 0 : .12
                            }}
                        >

                            <p className="spd-kicker">
                                {category.name}
                                {subcategoryName
                                    ? ` / ${subcategoryName}`
                                    : ""}
                            </p>

                            <h2>{product.name}<em>.</em></h2>

                            {product.code && (
                                <p className="spd-product-code">
                                    Product Code: {product.code}
                                </p>
                            )}

                            <p className="spd-description">
                                {product.description}
                            </p>


                            {/* SPECIFICATIONS PREVIEW */}

                            {specifications.length > 0 && (

                                <div className="spd-quick-specs">

                                    <h3>Technical Overview</h3>

                                    <dl>

                                        {specifications
                                            .slice(0, 5)
                                            .map(([label, value]) => (
                                                <div key={label}>
                                                    <dt>{label}</dt>
                                                    <dd>{String(value)}</dd>
                                                </div>
                                            ))}

                                    </dl>

                                </div>

                            )}


                            {/* QUANTITY SELECTOR */}

                            <div className="spd-quantity-row">

                                <div>
                                    <strong>Quantity</strong>
                                    <p>Required units</p>
                                </div>

                                <div className="spd-quantity">

                                    <button
                                        type="button"
                                        aria-label="Decrease quantity"
                                        disabled={quantity <= 1}
                                        onClick={() =>
                                            setQuantity((q) =>
                                                Math.max(1, q - 1)
                                            )
                                        }
                                    >
                                        <Minus size={18} />
                                    </button>

                                    <span>{quantity}</span>

                                    <button
                                        type="button"
                                        aria-label="Increase quantity"
                                        disabled={quantity >= 999}
                                        onClick={() =>
                                            setQuantity((q) =>
                                                Math.min(999, q + 1)
                                            )
                                        }
                                    >
                                        <Plus size={18} />
                                    </button>

                                </div>

                            </div>


                            {/* PRODUCT ACTIONS */}

                            <div className="spd-actions">

                                <Link
                                    to={contactURL}
                                    className="spd-button spd-primary"
                                >
                                    Request Quotation
                                    <ArrowUpRight size={20} />
                                </Link>

                                <button
                                    type="button"
                                    className={`spd-button spd-secondary ${added ? "is-added" : ""
                                        }`}
                                    onClick={addToEnquiry}
                                >
                                    {added
                                        ? "Added to Enquiry"
                                        : "Add to Enquiry"}

                                    {added
                                        ? <Check size={20} />
                                        : <ClipboardList size={20} />}
                                </button>

                                <Link
                                    to="/enquiry"
                                    className="spd-button spd-secondary"
                                >
                                    View My Enquiry
                                    <ArrowRight size={20} />
                                </Link>

                                {validWhatsAppNumber && (
                                    <a
                                        href={whatsappURL}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="spd-button spd-whatsapp"
                                    >
                                        Enquire on WhatsApp
                                        <MessageCircle size={20} />
                                    </a>
                                )}

                            </div>

                            <div
                                className="spd-feedback"
                                aria-live="polite"
                            >
                                {added && (
                                    <p>
                                        Product added to your
                                        enquiry selection.
                                    </p>
                                )}

                                {storageError && (
                                    <p>{storageError}</p>
                                )}
                            </div>

                            <p className="spd-enquiry-note">
                                Contact our team for product
                                availability, quotation and
                                installation requirements.
                            </p>

                        </motion.div>

                    </div>

                </section>


                {/* DETAILED INFORMATION */}

                <section className="spd-information">

                    <div className="spd-wrap">

                        <div className="spd-tabs">

                            {[
                                ["description", "Description"],
                                ["specifications", "Specifications"],
                                ["downloads", "Downloads"]
                            ].map(([value, label]) => (

                                <button
                                    key={value}
                                    type="button"
                                    aria-pressed={activeTab === value}
                                    className={
                                        activeTab === value
                                            ? "is-active"
                                            : ""
                                    }
                                    onClick={() => setActiveTab(value)}
                                >
                                    {label}
                                </button>

                            ))}

                        </div>

                        <div
                            className="spd-tab-content"
                            key={activeTab}
                        >

                            {activeTab === "description" && (
                                <>
                                    <h3>About this product.</h3>

                                    <p>
                                        {product.detailedDescription ||
                                            product.description ||
                                            "Contact us for more product information."}
                                    </p>
                                </>
                            )}

                            {activeTab === "specifications" && (
                                <>
                                    <h3>Technical Specifications.</h3>

                                    {specifications.length ? (

                                        <dl className="spd-full-specs">

                                            {specifications.map(
                                                ([label, value]) => (
                                                    <div key={label}>
                                                        <dt>{label}</dt>
                                                        <dd>{String(value)}</dd>
                                                    </div>
                                                )
                                            )}

                                        </dl>

                                    ) : (

                                        <p>
                                            Contact our team for
                                            detailed technical
                                            specifications.
                                        </p>

                                    )}
                                </>
                            )}

                            {activeTab === "downloads" && (
                                <>
                                    <h3>Product Documentation.</h3>

                                    {documents.length ? (

                                        <div className="spd-documents">

                                            {documents.map(
                                                (document) => (

                                                    <a
                                                        key={document.name}
                                                        href={document.url}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                    >
                                                        <Download size={20} />
                                                        {document.name}
                                                        <ArrowUpRight size={16} />
                                                    </a>

                                                )
                                            )}

                                        </div>

                                    ) : (

                                        <p>
                                            Technical drawings and
                                            product documents can be
                                            requested from our team.
                                        </p>

                                    )}
                                </>
                            )}

                        </div>

                    </div>

                </section>


                {/* RELATED PRODUCTS */}

                {related.length > 0 && (

                    <section className="spd-related">

                        <div className="spd-wrap">

                            <div className="spd-section-heading">

                                <div>
                                    <p className="spd-kicker">
                                        DISCOVER MORE
                                    </p>

                                    <h2>
                                        Explore Related
                                        <br />
                                        <em>Products.</em>
                                    </h2>
                                </div>

                                <Link
                                    to={`/products/${category.slug}`}
                                >
                                    View collection
                                    <ArrowUpRight size={18} />
                                </Link>

                            </div>

                            <div className="spd-related-grid">

                                {related.map((item) => (
                                    <RelatedProduct
                                        key={item.id}
                                        product={item}
                                    />
                                ))}

                            </div>

                        </div>

                    </section>

                )}

            </main>
        </>
    );
}


/* =========================================
   DYNAMIC PRODUCT ROUTE
========================================= */

export default function ProductDetails() {

    const params = useParams();

    const categorySlug =
        params.category ||
        params.categorySlug ||
        params.categoryId;

    const productSlug =
        params.productSlug ||
        params.product ||
        params.slug ||
        params.productId ||
        params.id;

    const product = catalogue.find(
        (item) =>
            (
                item.slug === productSlug ||
                String(item.id) === productSlug
            ) &&
            (!categorySlug ||
                item.category === categorySlug) &&
            item.published
    );

    const category = productCategories.find(
        (item) =>
            item.slug === (
                product?.category || categorySlug
            )
    );

    useEffect(() => {
        window.scrollTo({
            top: 0,
            behavior: "instant"
        });
    }, [categorySlug, productSlug]);

    if (!product || !category) {
        return (
            <main className="spd-page spd-not-found">

                <Package size={55} strokeWidth={1.2} />

                <h1>Product not found.</h1>

                <p>
                    Explore our available product collections.
                </p>

                <Link
                    className="spd-button spd-primary"
                    to="/products"
                >
                    Back to Products
                    <ArrowRight size={20} />
                </Link>

            </main>
        );
    }

    return (
        <ProductContent
            key={product.id}
            product={product}
            category={category}
        />
    );
}