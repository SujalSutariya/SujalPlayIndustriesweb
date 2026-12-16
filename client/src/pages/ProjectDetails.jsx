
import { useState, useEffect, useRef } from "react";

import {
    Link,
    useParams
} from "react-router-dom";

import {
    ArrowLeft,
    ArrowRight,
    ArrowUpRight,
    ChevronRight,
    ChevronLeft,
    MapPin,
    Building2,
    CalendarDays,
    Layers,
    Package,
    Maximize2,
    X
} from "lucide-react";

import PageTransition from "../components/common/PageTransition";

import {
    getProjectBySlug,
    getPublishedProjects
} from "../data/projectsData";

import {
    ProjectImage,
    ProjectCard
} from "./Projects";

import "./Projects.css";


/* =========================================
   PROJECT IMAGE GALLERY
========================================= */

function ProjectGallery({ project }) {

    const images = [
        ...new Set([
            project.cover,
            ...(project.images || [])
        ].filter(Boolean))
    ];

    const [active, setActive] = useState(0);

    const dialogRef = useRef(null);

    const changeImage = (direction) => {

        setActive((current) =>
            (current + direction + images.length) %
            images.length
        );

    };

    return (

        <div className="spp-detail-gallery">

            <div className="spp-detail-main-image">

                <ProjectImage
                    src={images[active]}
                    alt={`${project.title} - photograph ${active + 1}`}
                />

                {images.length > 0 && (

                    <button
                        type="button"
                        className="spp-expand-image"
                        aria-label="Enlarge project photograph"
                        onClick={() =>
                            dialogRef.current?.showModal()
                        }
                    >
                        <Maximize2 size={23} />
                    </button>

                )}

            </div>

            {images.length > 1 && (

                <div className="spp-detail-thumbnails">

                    {images.map((image, index) => (

                        <button
                            key={`${image}-${index}`}
                            type="button"
                            aria-label={`View photograph ${index + 1}`}
                            aria-pressed={active === index}
                            className={
                                active === index
                                    ? "is-active"
                                    : ""
                            }
                            onClick={() => setActive(index)}
                        >

                            <ProjectImage
                                src={image}
                                alt={`${project.title} - thumbnail ${index + 1}`}
                            />

                        </button>

                    ))}

                </div>

            )}

            <dialog
                ref={dialogRef}
                className="spp-lightbox"
                aria-label="Project photograph preview"
                onClick={(event) => {
                    if (event.target === event.currentTarget) {
                        dialogRef.current?.close();
                    }
                }}
                onKeyDown={(event) => {

                    if (images.length < 2) return;

                    if (event.key === "ArrowLeft") {
                        changeImage(-1);
                    }

                    if (event.key === "ArrowRight") {
                        changeImage(1);
                    }

                }}
            >

                <button
                    type="button"
                    className="spp-lightbox-close"
                    aria-label="Close photograph"
                    onClick={() => dialogRef.current?.close()}
                    autoFocus
                >
                    <X size={28} />
                </button>

                <ProjectImage
                    src={images[active]}
                    alt={project.title}
                />

                {images.length > 1 && (

                    <>

                        <button
                            type="button"
                            className="spp-lightbox-arrow is-prev"
                            aria-label="Previous photograph"
                            onClick={() => changeImage(-1)}
                        >
                            <ChevronLeft size={28} />
                        </button>

                        <button
                            type="button"
                            className="spp-lightbox-arrow is-next"
                            aria-label="Next photograph"
                            onClick={() => changeImage(1)}
                        >
                            <ChevronRight size={28} />
                        </button>

                    </>

                )}

            </dialog>

        </div>

    );
}


/* =========================================
   PROJECT DETAIL CONTENT
========================================= */

function ProjectContent({ project }) {

    const related = getPublishedProjects()
        .filter((item) => item.id !== project.id)
        .sort((a, b) =>
            Number(b.category === project.category) -
            Number(a.category === project.category)
        )
        .slice(0, 3);

    const information = [

        {
            label: "Client / Organization",
            value: project.client,
            Icon: Building2
        },

        {
            label: "Project Location",
            value: project.location,
            Icon: MapPin
        },

        {
            label: "Completion Year",
            value: project.year,
            Icon: CalendarDays
        },

        {
            label: "Project Category",
            value: project.category,
            Icon: Layers
        }

    ].filter((item) => item.value);

    return (

        <>
            <PageTransition />

            <main className="spp-page">

                {/* PROJECT DETAILS HERO */}

                <section className="spp-detail-hero">

                    <div className="spp-wrap">

                        <nav
                            className="spp-breadcrumb"
                            aria-label="Breadcrumb"
                        >

                            <Link to="/">Home</Link>

                            <ChevronRight size={13} />

                            <Link to="/projects">
                                Projects
                            </Link>

                            <ChevronRight size={13} />

                            <span aria-current="page">
                                {project.title}
                            </span>

                        </nav>

                        <p className="spp-kicker">
                            {project.category}
                        </p>

                        {project.demo && (

                            <p className="spp-preview-text">
                                DEVELOPMENT PREVIEW
                            </p>

                        )}

                        <h1>
                            {project.title}
                            <em>.</em>
                        </h1>

                        {project.location && (

                            <p className="spp-detail-location">

                                <MapPin size={19} />

                                {project.location}

                            </p>

                        )}

                        <Link
                            to="/projects"
                            className="spp-back-link"
                        >

                            <ArrowLeft size={17} />

                            Back to Projects

                        </Link>

                    </div>

                </section>


                {/* MAIN PROJECT OVERVIEW */}

                <section className="spp-section">

                    <div className="spp-wrap">

                        <ProjectGallery project={project} />

                        <div className="spp-detail-grid">

                            <div className="spp-detail-copy">

                                <p className="spp-kicker">
                                    ABOUT THE PROJECT
                                </p>

                                <h2>
                                    Project <em>Overview.</em>
                                </h2>

                                <p>
                                    {project.description}
                                </p>

                                {project.details && (

                                    <p>
                                        {project.details}
                                    </p>

                                )}

                                {!!project.equipment?.length && (

                                    <div className="spp-equipment">

                                        <h3>
                                            Equipment Included
                                        </h3>

                                        {project.equipment.map(
                                            (equipment, index) => (

                                                <div
                                                    key={`${equipment}-${index}`}
                                                >

                                                    <Package size={19} />

                                                    {equipment}

                                                </div>

                                            )
                                        )}

                                    </div>

                                )}

                            </div>


                            {/* PROJECT INFORMATION */}

                            <aside className="spp-info-panel">

                                <h3>Project Information</h3>

                                {information.map(
                                    ({ label, value, Icon }) => (

                                        <div
                                            className="spp-info-row"
                                            key={label}
                                        >

                                            <Icon
                                                size={23}
                                                strokeWidth={1.5}
                                            />

                                            <div>

                                                <span>{label}</span>

                                                <strong>
                                                    {value}
                                                </strong>

                                            </div>

                                        </div>

                                    )
                                )}

                                <Link
                                    to={`/contact?project=${encodeURIComponent(
                                        project.title
                                    )}`}
                                    className="spp-primary-button"
                                >

                                    Enquire for Similar Project

                                    <ArrowUpRight size={19} />

                                </Link>

                            </aside>

                        </div>

                    </div>

                </section>


                {/* RELATED PROJECTS */}

                {related.length > 0 && (

                    <section className="spp-section spp-related">

                        <div className="spp-wrap">

                            <div className="spp-section-heading">

                                <div>

                                    <p className="spp-kicker">
                                        DISCOVER MORE
                                    </p>

                                    <h2>
                                        Related <em>Projects.</em>
                                    </h2>

                                </div>

                                <Link
                                    className="spp-text-link"
                                    to="/projects"
                                >

                                    View all projects

                                    <ArrowRight size={17} />

                                </Link>

                            </div>

                            <div className="spp-project-grid">

                                {related.map(
                                    (item, index) => (

                                        <ProjectCard
                                            key={item.id}
                                            project={item}
                                            index={index}
                                        />

                                    )
                                )}

                            </div>

                        </div>

                    </section>

                )}

            </main>

        </>

    );
}


/* =========================================
   DYNAMIC PROJECT ROUTE
========================================= */

export default function ProjectDetails() {

    const params = useParams();

    const slug =
        params.projectSlug ||
        params.slug ||
        params.id;

    const project = getProjectBySlug(slug);

    useEffect(() => {

        window.scrollTo(0, 0);

    }, [slug]);

    if (!project) {

        return (

            <main className="spp-page spp-not-found">

                <Building2
                    size={55}
                    strokeWidth={1}
                />

                <h1>Project not found.</h1>

                <p>
                    Explore our available project portfolio.
                </p>

                <Link
                    to="/projects"
                    className="spp-primary-button"
                >

                    Back to Projects

                    <ArrowRight size={19} />

                </Link>

            </main>

        );

    }

    return (

        <ProjectContent
            key={project.id}
            project={project}
        />

    );
}
