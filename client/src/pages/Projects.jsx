
import { useState, useMemo } from "react";

import { Link } from "react-router-dom";

import {
    ArrowUpRight,
    ArrowRight,
    ChevronRight,
    MapPin,
    Search,
    X,
    Building2,
    ImageOff
} from "lucide-react";

import {
    motion,
    useReducedMotion
} from "framer-motion";

import PageTransition from "../components/common/PageTransition";

import {
    projectCategories,
    getPublishedProjects
} from "../data/projectsData";

import "./Projects.css";


/* =========================================
   SAFE PROJECT IMAGE
========================================= */

export function ProjectImage({
    src,
    alt,
    className = ""
}) {

    const [failedSrc, setFailedSrc] = useState("");

    return (

        <div className={`spp-image ${className}`}>

            {src && failedSrc !== src ? (

                <img
                    src={src}
                    alt={alt}
                    loading="lazy"
                    onError={() => setFailedSrc(src)}
                />

            ) : (

                <div className="spp-image-placeholder">

                    <ImageOff
                        size={48}
                        strokeWidth={1}
                    />

                    <span>
                        Project photograph
                    </span>

                </div>

            )}

        </div>

    );
}


/* =========================================
   PROJECT CARD
========================================= */

export function ProjectCard({
    project,
    index = 0
}) {

    const reduced = useReducedMotion();

    return (

        <motion.article
            className="spp-card"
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
                amount: .12
            }}
            transition={{
                duration: reduced ? 0 : .6,
                delay: reduced ? 0 : (index % 3) * .08
            }}
        >

            <Link
                to={`/projects/${project.slug}`}
                className="spp-card-link"
            >

                <div className="spp-card-visual">

                    <ProjectImage
                        src={project.cover}
                        alt={project.title}
                    />

                    <span className="spp-card-category">
                        {project.category}
                    </span>

                    {project.demo && (
                        <span className="spp-demo-label">
                            DEVELOPMENT PREVIEW
                        </span>
                    )}

                    <span className="spp-card-arrow">
                        <ArrowUpRight size={23} />
                    </span>

                </div>

                <div className="spp-card-body">

                    {project.client && (
                        <p className="spp-client-name">
                            {project.client}
                        </p>
                    )}

                    <h3>{project.title}</h3>

                    <p className="spp-card-description">
                        {project.description}
                    </p>

                    <div className="spp-card-footer">

                        {project.location ? (

                            <span>
                                <MapPin size={15} />
                                {project.location}
                            </span>

                        ) : (

                            <span>
                                {project.category}
                            </span>

                        )}

                        <span className="spp-view-link">
                            View project
                            <ArrowRight size={16} />
                        </span>

                    </div>

                </div>

            </Link>

        </motion.article>

    );
}


/* =========================================
   FEATURED PROJECT
========================================= */

function FeaturedProject({ project }) {

    const reduced = useReducedMotion();

    return (

        <motion.article
            className="spp-featured"
            initial={
                reduced
                    ? false
                    : { opacity: 0, y: 25 }
            }
            whileInView={{
                opacity: 1,
                y: 0
            }}
            viewport={{ once: true }}
            transition={{ duration: reduced ? 0 : .7 }}
        >

            <ProjectImage
                src={project.cover}
                alt={project.title}
                className="spp-featured-image"
            />

            <div className="spp-featured-content">

                <p className="spp-kicker">
                    FEATURED PROJECT
                </p>

                {project.demo && (
                    <span className="spp-preview-text">
                        Development preview
                    </span>
                )}

                <h2>
                    {project.title}
                    <em>.</em>
                </h2>

                {project.client && (
                    <p className="spp-featured-client">
                        {project.client}
                    </p>
                )}

                <p>
                    {project.description}
                </p>

                {project.location && (

                    <div className="spp-featured-location">

                        <MapPin size={17} />

                        {project.location}

                    </div>

                )}

                <Link
                    to={`/projects/${project.slug}`}
                    className="spp-primary-button"
                >
                    Explore Project
                    <ArrowUpRight size={20} />
                </Link>

            </div>

        </motion.article>

    );
}


/* =========================================
   MAIN PROJECTS PAGE
========================================= */

export default function Projects() {

    const [activeCategory, setActiveCategory] =
        useState("All Projects");

    const [search, setSearch] =
        useState("");

    const reduced = useReducedMotion();

    const allProjects = getPublishedProjects();

    const featured = allProjects.find(
        (project) => project.featured
    );

    const filteredProjects = useMemo(() => {

        const term = search.trim().toLowerCase();

        return getPublishedProjects().filter(
            (project) => {

                const categoryMatch =
                    activeCategory === "All Projects" ||
                    project.category === activeCategory;

                const searchMatch = [
                    project.title,
                    project.client,
                    project.location,
                    project.category,
                    project.description,
                    ...(project.equipment || [])
                ]
                    .join(" ")
                    .toLowerCase()
                    .includes(term);

                return categoryMatch && searchMatch;

            }
        );

    }, [activeCategory, search]);

    const resetFilters = () => {

        setSearch("");
        setActiveCategory("All Projects");

    };

    return (

        <>
            <PageTransition />

            <main className="spp-page">

                {/* PROJECTS HERO */}

                <section className="spp-hero">

                    <div className="spp-wrap">

                        <nav
                            className="spp-breadcrumb"
                            aria-label="Breadcrumb"
                        >
                            <Link to="/">Home</Link>

                            <ChevronRight size={14} />

                            <span aria-current="page">
                                Projects
                            </span>
                        </nav>

                        <div className="spp-hero-grid">

                            <motion.div
                                initial={
                                    reduced
                                        ? false
                                        : { opacity: 0, y: 25 }
                                }
                                animate={{
                                    opacity: 1,
                                    y: 0
                                }}
                                transition={{
                                    duration: reduced ? 0 : .7
                                }}
                            >

                                <p className="spp-kicker">
                                    FROM PLANNING TO PLAY
                                </p>

                                <h1>
                                    Ideas into Reality.
                                    <br />
                                    <em>
                                        Spaces into
                                        <br />
                                        Experiences.
                                    </em>
                                </h1>

                                <p className="spp-hero-description">
                                    Discover how Sujal Play Industries
                                    brings playgrounds, fitness spaces
                                    and recreational environments
                                    to life.
                                </p>

                            </motion.div>

                            <div className="spp-hero-visual">

                                <svg
                                    viewBox="0 0 400 300"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.5"
                                    aria-hidden="true"
                                >

                                    <g opacity=".15">
                                        {Array.from(
                                            { length: 16 },
                                            (_, i) => (
                                                <path
                                                    key={`h-${i}`}
                                                    d={`M0 ${i * 20}H400`}
                                                />
                                            )
                                        )}

                                        {Array.from(
                                            { length: 21 },
                                            (_, i) => (
                                                <path
                                                    key={`v-${i}`}
                                                    d={`M${i * 20} 0V300`}
                                                />
                                            )
                                        )}
                                    </g>

                                    <path d="M35 210L195 130L365 210L205 285Z" />

                                    <path d="M80 185V85L140 35L200 85V185" />

                                    <path d="M80 85H200M95 100H185V135H95Z" />

                                    <path d="M200 120C280 120 235 225 340 225" />

                                    <path d="M200 135C265 135 230 240 340 240" />

                                    <path d="M115 135V195M140 135V205" />

                                    <path d="M115 150H140M115 170H140M115 190H140" />

                                    <path d="M255 165V60H345V205" />

                                    <path d="M280 60V135M315 60V135" />

                                    <rect
                                        x="275"
                                        y="135"
                                        width="45"
                                        height="8"
                                        rx="3"
                                    />

                                    <path
                                        d="M20 245H380"
                                        strokeDasharray="5 7"
                                        opacity=".5"
                                    />

                                </svg>

                                <span>
                                    CONCEPT / EXECUTION / INSTALLATION
                                </span>

                            </div>

                        </div>

                        <div className="spp-hero-footer">

                            <span>
                                Manufacturing since 2005
                            </span>

                            <span>
                                SUJAL PLAY INDUSTRIES
                            </span>

                        </div>

                    </div>

                </section>


                {/* FEATURED PROJECT */}

                {featured && (

                    <section className="spp-section spp-featured-section">

                        <div className="spp-wrap">

                            <div className="spp-section-heading">

                                <div>

                                    <p className="spp-kicker">
                                        PROJECT HIGHLIGHT
                                    </p>

                                    <h2>
                                        Bringing spaces
                                        <br />
                                        <em>to life.</em>
                                    </h2>

                                </div>

                            </div>

                            <FeaturedProject project={featured} />

                        </div>

                    </section>

                )}


                {/* PROJECT PORTFOLIO */}

                <section className="spp-section spp-portfolio">

                    <div className="spp-wrap">

                        <div className="spp-section-heading">

                            <div>

                                <p className="spp-kicker">
                                    OUR PROJECT PORTFOLIO
                                </p>

                                <h2>
                                    Built Across
                                    <br />
                                    <em>India.</em>
                                </h2>

                            </div>

                            <div className="spp-search">

                                <Search size={20} />

                                <input
                                    type="search"
                                    value={search}
                                    aria-label="Search projects"
                                    placeholder="Search client, project, location..."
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


                        {/* CATEGORY FILTERS */}

                        <div className="spp-filters">

                            {projectCategories.map(
                                (category) => (

                                    <button
                                        key={category}
                                        type="button"
                                        aria-pressed={
                                            activeCategory === category
                                        }
                                        className={
                                            activeCategory === category
                                                ? "is-active"
                                                : ""
                                        }
                                        onClick={() =>
                                            setActiveCategory(category)
                                        }
                                    >
                                        {category}
                                    </button>

                                )
                            )}

                        </div>

                        <p
                            className="spp-result-count"
                            aria-live="polite"
                        >
                            {filteredProjects.length}
                            {" "}
                            {filteredProjects.length === 1
                                ? "project"
                                : "projects"}
                        </p>


                        {/* PROJECT GRID */}

                        {filteredProjects.length ? (

                            <div className="spp-project-grid">

                                {filteredProjects.map(
                                    (project, index) => (

                                        <ProjectCard
                                            key={project.id}
                                            project={project}
                                            index={index}
                                        />

                                    )
                                )}

                            </div>

                        ) : (

                            <div className="spp-empty">

                                <Building2
                                    size={50}
                                    strokeWidth={1}
                                />

                                <h3>
                                    {allProjects.length
                                        ? "No matching projects."
                                        : "Explore our capabilities."}
                                </h3>

                                <p>
                                    {allProjects.length
                                        ? "Try selecting another category or changing your search."
                                        : "Contact our team to learn more about our completed installations and project experience."}
                                </p>

                                {allProjects.length ? (

                                    <button
                                        type="button"
                                        className="spp-primary-button"
                                        onClick={resetFilters}
                                    >
                                        Reset Filters
                                    </button>

                                ) : (

                                    <Link
                                        to="/contact"
                                        className="spp-primary-button"
                                    >
                                        Contact Our Team
                                        <ArrowUpRight size={18} />
                                    </Link>

                                )}

                            </div>

                        )}

                    </div>

                </section>


                {/* CLOSING CTA */}

                <section className="spp-closing">

                    <div className="spp-wrap">

                        <div className="spp-closing-inner">

                            <div>

                                <p className="spp-kicker">
                                    LET'S BUILD TOGETHER
                                </p>

                                <h2>
                                    Your project
                                    <br />
                                    could be next.
                                </h2>

                                <p>
                                    Tell us about your available
                                    space, equipment requirements
                                    and project vision.
                                </p>

                            </div>

                            <Link
                                to="/contact"
                                className="spp-white-button"
                            >
                                Discuss Your Project
                                <ArrowUpRight size={21} />
                            </Link>

                        </div>

                    </div>

                </section>

            </main>

        </>

    );
}
