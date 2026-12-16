
import {
    useState,
    useMemo,
    useEffect,
    useRef
} from "react";

import { Link } from "react-router-dom";

import {
    ArrowUpRight,
    ArrowRight,
    ChevronRight,
    ChevronLeft,
    Search,
    X,
    Maximize2,
    Play,
    ImageOff,
    Images,
    Film
} from "lucide-react";

import {
    motion,
    useReducedMotion
} from "framer-motion";

import PageTransition from "../components/common/PageTransition";

import {
    galleryCategories,
    getGalleryMedia
} from "../data/galleryData";

import "./Gallery.css";


const PAGE_SIZE = 12;


/* =========================================
   SAFE MEDIA IMAGE
========================================= */

function GalleryImage({
    src,
    alt,
    type = "image"
}) {

    const [failedSrc, setFailedSrc] =
        useState("");

    if (!src || failedSrc === src) {

        return (

            <div className="spg-placeholder">

                {type === "video"
                    ? <Film size={48} strokeWidth={1} />
                    : <ImageOff size={48} strokeWidth={1} />}

                <span>
                    {type === "video"
                        ? "Video preview"
                        : "Photograph"}
                </span>

            </div>

        );

    }

    return (

        <img
            src={src}
            alt={alt}
            loading="lazy"
            onError={() => setFailedSrc(src)}
        />

    );

}


/* =========================================
   GALLERY TILE
========================================= */

function GalleryTile({
    item,
    onOpen,
    index
}) {

    const reduced = useReducedMotion();

    return (

        <motion.article
            className="spg-tile"
            initial={
                reduced
                    ? false
                    : { opacity: 0, y: 24 }
            }
            whileInView={{
                opacity: 1,
                y: 0
            }}
            viewport={{
                once: true,
                amount: .1
            }}
            transition={{
                duration: reduced ? 0 : .55,
                delay: reduced
                    ? 0
                    : (index % 3) * .07
            }}
        >

            <button
                type="button"
                className="spg-tile-button"
                onClick={() => onOpen(item.id)}
                aria-label={
                    item.type === "video"
                        ? `Play ${item.title}`
                        : `View ${item.title}`
                }
                style={{
                    aspectRatio:
                        item.aspectRatio || "4 / 3"
                }}
            >

                <GalleryImage
                    src={
                        item.type === "video"
                            ? item.poster
                            : item.src
                    }
                    alt={item.title}
                    type={item.type}
                />

                <div className="spg-tile-shade" />

                {item.demo && (

                    <span className="spg-demo">
                        DEVELOPMENT PREVIEW
                    </span>

                )}

                {item.type === "video" && (

                    <span className="spg-video-play">

                        <Play
                            size={30}
                            fill="currentColor"
                        />

                    </span>

                )}

                <div className="spg-tile-caption">

                    <div>

                        <span>
                            {item.category}
                        </span>

                        <h3>
                            {item.title}
                        </h3>

                    </div>

                    <span className="spg-expand">

                        {item.type === "video"
                            ? <Play size={19} />
                            : <Maximize2 size={19} />}

                    </span>

                </div>

            </button>

        </motion.article>

    );

}


/* =========================================
   FULL-SCREEN LIGHTBOX
========================================= */

function GalleryLightbox({
    items,
    activeId,
    setActiveId,
    onClose
}) {

    const dialogRef = useRef(null);

    const activeIndex = items.findIndex(
        (item) => item.id === activeId
    );

    const current = items[activeIndex];

    const [failedVideo, setFailedVideo] =
        useState("");

    useEffect(() => {

        const dialog = dialogRef.current;

        const previousOverflow =
            document.body.style.overflow;

        dialog?.showModal();

        document.body.style.overflow =
            "hidden";

        return () => {

            if (dialog?.open) {
                dialog.close();
            }

            document.body.style.overflow =
                previousOverflow;

        };

    }, []);


    const changeMedia = (direction) => {

        if (!items.length) return;

        const nextIndex =
            (
                activeIndex +
                direction +
                items.length
            ) % items.length;

        setActiveId(items[nextIndex].id);

    };


    if (!current) return null;


    return (

        <dialog
            ref={dialogRef}
            className="spg-lightbox"
            aria-label="Gallery media preview"
            onCancel={(event) => {

                event.preventDefault();

                onClose();

            }}
            onClick={(event) => {

                if (
                    event.target ===
                    event.currentTarget
                ) {
                    onClose();
                }

            }}
            onKeyDown={(event) => {

                if (
                    event.target.tagName === "VIDEO"
                ) {
                    return;
                }

                if (event.key === "ArrowLeft") {

                    event.preventDefault();

                    changeMedia(-1);

                }

                if (event.key === "ArrowRight") {

                    event.preventDefault();

                    changeMedia(1);

                }

            }}
        >

            <div className="spg-lightbox-top">

                <span>
                    {String(activeIndex + 1)
                        .padStart(2, "0")}
                    {" / "}
                    {String(items.length)
                        .padStart(2, "0")}
                </span>

                <button
                    type="button"
                    className="spg-lightbox-close"
                    aria-label="Close gallery preview"
                    onClick={onClose}
                    autoFocus
                >
                    <X size={27} />
                </button>

            </div>


            <div className="spg-lightbox-content">

                {current.type === "video" ? (

                    failedVideo === current.src ? (

                        <div className="spg-video-error">

                            <Film size={50} />

                            <p>
                                Video is currently unavailable.
                            </p>

                        </div>

                    ) : (

                        <video
                            key={current.src}
                            src={current.src}
                            poster={current.poster || undefined}
                            controls
                            playsInline
                            preload="metadata"
                            onError={() =>
                                setFailedVideo(current.src)
                            }
                        />

                    )

                ) : (

                    <GalleryImage
                        key={current.src}
                        src={current.src}
                        alt={current.title}
                    />

                )}

            </div>


            {items.length > 1 && (

                <>

                    <button
                        type="button"
                        className="spg-lightbox-arrow is-prev"
                        aria-label="Previous media"
                        onClick={() => changeMedia(-1)}
                    >
                        <ChevronLeft size={28} />
                    </button>

                    <button
                        type="button"
                        className="spg-lightbox-arrow is-next"
                        aria-label="Next media"
                        onClick={() => changeMedia(1)}
                    >
                        <ChevronRight size={28} />
                    </button>

                </>

            )}


            <div className="spg-lightbox-footer">

                <div>

                    <span>
                        {current.category}
                    </span>

                    <h3>
                        {current.title}
                    </h3>

                    {current.location && (

                        <p>
                            {current.location}
                        </p>

                    )}

                    {current.demo && (

                        <p>
                            Development preview
                        </p>

                    )}

                </div>

                {current.projectSlug && (

                    <Link
                        to={`/projects/${current.projectSlug}`}
                        onClick={onClose}
                    >
                        View Project
                        <ArrowUpRight size={19} />
                    </Link>

                )}

            </div>

        </dialog>

    );

}


/* =========================================
   MAIN GALLERY PAGE
========================================= */

export default function Gallery() {

    const reduced = useReducedMotion();

    const [category, setCategory] =
        useState("All Media");

    const [search, setSearch] =
        useState("");

    const [visibleCount, setVisibleCount] =
        useState(PAGE_SIZE);

    const [activeId, setActiveId] =
        useState(null);


    const allMedia = useMemo(
        () => getGalleryMedia(),
        []
    );


    const filteredMedia = useMemo(() => {

        const term =
            search.trim().toLowerCase();

        return allMedia.filter((item) => {

            const categoryMatch =
                category === "All Media" ||
                (
                    category === "Videos"
                        ? item.type === "video"
                        : item.category === category
                );

            const searchMatch = [

                item.title,
                item.category,
                item.description,
                item.client,
                item.location

            ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase()
                .includes(term);

            return categoryMatch && searchMatch;

        });

    }, [allMedia, category, search]);


    const visibleMedia =
        filteredMedia.slice(0, visibleCount);


    const changeCategory = (value) => {

        setCategory(value);

        setVisibleCount(PAGE_SIZE);

    };


    const changeSearch = (event) => {

        setSearch(event.target.value);

        setVisibleCount(PAGE_SIZE);

    };


    const clearFilters = () => {

        setCategory("All Media");

        setSearch("");

        setVisibleCount(PAGE_SIZE);

    };


    return (

        <>

            <PageTransition />

            <main className="spg-page">


                {/* HERO SECTION */}

                <section className="spg-hero">

                    <div className="spg-wrap">

                        <nav
                            className="spg-breadcrumb"
                            aria-label="Breadcrumb"
                        >

                            <Link to="/">Home</Link>

                            <ChevronRight size={14} />

                            <span aria-current="page">
                                Gallery
                            </span>

                        </nav>


                        <div className="spg-hero-grid">

                            <motion.div
                                initial={
                                    reduced
                                        ? false
                                        : {
                                            opacity: 0,
                                            y: 25
                                        }
                                }
                                animate={{
                                    opacity: 1,
                                    y: 0
                                }}
                                transition={{
                                    duration: reduced
                                        ? 0
                                        : .7
                                }}
                            >

                                <p className="spg-kicker">
                                    A CLOSER LOOK AT OUR WORLD
                                </p>

                                <h1>
                                    Beyond the Product.
                                    <br />
                                    <em>
                                        Every Picture,
                                        <br />
                                        a Story.
                                    </em>
                                </h1>

                                <p className="spg-hero-description">
                                    Explore our equipment,
                                    craftsmanship, manufacturing
                                    facilities and recreational
                                    spaces brought to life.
                                </p>

                            </motion.div>


                            <div
                                className="spg-hero-art"
                                aria-hidden="true"
                            >

                                <svg
                                    viewBox="0 0 320 260"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.4"
                                    strokeLinejoin="round"
                                >

                                    <g opacity=".12">

                                        {Array.from(
                                            { length: 14 },
                                            (_, i) => (

                                                <path
                                                    key={`h-${i}`}
                                                    d={`M0 ${i * 20}H320`}
                                                />

                                            )
                                        )}

                                        {Array.from(
                                            { length: 17 },
                                            (_, i) => (

                                                <path
                                                    key={`v-${i}`}
                                                    d={`M${i * 20} 0V260`}
                                                />

                                            )
                                        )}

                                    </g>

                                    <g transform="rotate(-9 100 100)">

                                        <rect
                                            x="25"
                                            y="30"
                                            width="135"
                                            height="155"
                                            rx="5"
                                        />

                                        <circle
                                            cx="63"
                                            cy="70"
                                            r="12"
                                        />

                                        <path d="M38 155L75 112L105 142L125 121L148 155Z" />

                                    </g>

                                    <g transform="rotate(10 220 145)">

                                        <rect
                                            x="145"
                                            y="65"
                                            width="145"
                                            height="160"
                                            rx="5"
                                        />

                                        <path d="M165 192V120L200 90L235 120V192" />

                                        <path d="M165 120H235M175 135H225" />

                                        <path d="M235 140C267 140 248 190 280 190" />

                                        <path d="M188 140V195M205 140V195M188 155H205M188 175H205" />

                                    </g>

                                </svg>

                                <span>
                                    DESIGN / DETAILS / EXPERIENCES
                                </span>

                            </div>

                        </div>


                        <div className="spg-hero-footer">

                            <span>
                                The world of Sujal Play Industries
                            </span>

                            <span>
                                EST. 2005
                            </span>

                        </div>

                    </div>

                </section>


                {/* GALLERY CONTENT */}

                <section className="spg-gallery-section">

                    <div className="spg-wrap">

                        <div className="spg-section-heading">

                            <div>

                                <p className="spg-kicker">
                                    EXPLORE OUR GALLERY
                                </p>

                                <h2>
                                    A world of
                                    <br />
                                    <em>possibilities.</em>
                                </h2>

                            </div>


                            <div className="spg-search">

                                <Search size={20} />

                                <input
                                    type="search"
                                    aria-label="Search gallery"
                                    placeholder="Search photographs..."
                                    value={search}
                                    onChange={changeSearch}
                                />

                                {search && (

                                    <button
                                        type="button"
                                        aria-label="Clear search"
                                        onClick={() => {

                                            setSearch("");

                                            setVisibleCount(
                                                PAGE_SIZE
                                            );

                                        }}
                                    >
                                        <X size={18} />
                                    </button>

                                )}

                            </div>

                        </div>


                        {/* CATEGORY FILTERS */}

                        <div className="spg-filters">

                            {galleryCategories.map(
                                (item) => (

                                    <button
                                        type="button"
                                        key={item}
                                        className={
                                            category === item
                                                ? "is-active"
                                                : ""
                                        }
                                        aria-pressed={
                                            category === item
                                        }
                                        onClick={() =>
                                            changeCategory(item)
                                        }
                                    >

                                        {item === "All Media" && (
                                            <Images size={16} />
                                        )}

                                        {item === "Videos" && (
                                            <Play size={15} />
                                        )}

                                        {item}

                                    </button>

                                )
                            )}

                        </div>


                        <div
                            className="spg-result-count"
                            aria-live="polite"
                        >
                            Showing {visibleMedia.length}
                            {" of "}
                            {filteredMedia.length}
                            {" media items"}
                        </div>


                        {/* MASONRY GALLERY */}

                        {visibleMedia.length ? (

                            <div className="spg-masonry">

                                {visibleMedia.map(
                                    (item, index) => (

                                        <GalleryTile
                                            key={item.id}
                                            item={item}
                                            index={index}
                                            onOpen={setActiveId}
                                        />

                                    )
                                )}

                            </div>

                        ) : (

                            <div className="spg-empty">

                                <Images
                                    size={55}
                                    strokeWidth={1}
                                />

                                <h3>
                                    No media found.
                                </h3>

                                <p>
                                    Explore another category
                                    or change your search.
                                </p>

                                <button
                                    type="button"
                                    className="spg-primary-button"
                                    onClick={clearFilters}
                                >
                                    View All Media
                                </button>

                            </div>

                        )}


                        {/* LOAD MORE */}

                        {visibleCount <
                            filteredMedia.length && (

                            <div className="spg-load-more">

                                <button
                                    type="button"
                                    onClick={() =>
                                        setVisibleCount(
                                            (current) =>
                                                current +
                                                PAGE_SIZE
                                        )
                                    }
                                >

                                    Load More Media

                                    <span>
                                        +
                                    </span>

                                </button>

                            </div>

                        )}

                    </div>

                </section>


                {/* CLOSING CTA */}

                <section className="spg-closing">

                    <div className="spg-wrap">

                        <div className="spg-closing-inner">

                            <div>

                                <p className="spg-kicker">
                                    LET'S CREATE SOMETHING
                                </p>

                                <h2>
                                    Inspired by
                                    <br />
                                    what you see?
                                </h2>

                                <p>
                                    Explore our complete
                                    collection or discuss
                                    your next project
                                    with our team.
                                </p>

                            </div>

                            <div className="spg-closing-actions">

                                <Link
                                    to="/contact"
                                    className="spg-primary-button"
                                >

                                    Discuss Your Project

                                    <ArrowUpRight size={20} />

                                </Link>

                                <Link
                                    to="/products"
                                    className="spg-outline-button"
                                >

                                    Explore Products

                                    <ArrowRight size={18} />

                                </Link>

                            </div>

                        </div>

                    </div>

                </section>


                {/* MEDIA LIGHTBOX */}

                {activeId && (

                    <GalleryLightbox
                        items={filteredMedia}
                        activeId={activeId}
                        setActiveId={setActiveId}
                        onClose={() =>
                            setActiveId(null)
                        }
                    />

                )}

            </main>

        </>

    );

}
