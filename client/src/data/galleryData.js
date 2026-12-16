
import playground from "../assets/products/multy.png";
import fitness from "../assets/products/seven.png";
import climber from "../assets/products/fifth.png";
import swings from "../assets/products/swing.png";
import slides from "../assets/products/slide.png";

import {
    getPublishedProjects
} from "./projectsData";


const asset = (file) =>
    file
        ? `${import.meta.env.BASE_URL}gallery/${file}`
        : "";


export const galleryCategories = [
    "All Media",
    "Playground Equipment",
    "Outdoor Fitness",
    "Project Installations",
    "Manufacturing & Factory",
    "Office & Infrastructure",
    "Videos"
];


export const galleryMedia = [

    {
        id: "gallery-001",
        title: "Multiplay Equipment",
        category: "Playground Equipment",
        type: "image",
        src: playground,
        aspectRatio: "4 / 3",
        description: "Multiplay equipment collection.",
        published: true
    },

    {
        id: "gallery-002",
        title: "Outdoor Fitness Equipment",
        category: "Outdoor Fitness",
        type: "image",
        src: fitness,
        aspectRatio: "4 / 3",
        description: "Outdoor exercise equipment.",
        published: true
    },

    {
        id: "gallery-003",
        title: "Playground Climbers",
        category: "Playground Equipment",
        type: "image",
        src: climber,
        aspectRatio: "3 / 4",
        description: "Outdoor climbing equipment.",
        published: true
    },

    {
        id: "gallery-004",
        title: "Outdoor Swings",
        category: "Playground Equipment",
        type: "image",
        src: swings,
        aspectRatio: "4 / 3",
        description: "Outdoor swing collection.",
        published: true
    },

    {
        id: "gallery-005",
        title: "Playground Slides",
        category: "Playground Equipment",
        type: "image",
        src: slides,
        aspectRatio: "1 / 1",
        description: "Outdoor slide equipment.",
        published: true
    },

    {
        id: "gallery-006",
        title: "Our Manufacturing Facility",
        category: "Manufacturing & Factory",
        type: "image",
        src: asset("images/factory.webp"),
        aspectRatio: "16 / 10",
        description: "Our in-house manufacturing facility.",
        published: false,
        demo: true
    },

    {
        id: "gallery-007",
        title: "Manufacturing Process",
        category: "Manufacturing & Factory",
        type: "image",
        src: asset("images/manufacturing.webp"),
        aspectRatio: "3 / 4",
        description: "Fabrication and manufacturing activities.",
        published: false,
        demo: true
    },

    {
        id: "gallery-008",
        title: "Our Office",
        category: "Office & Infrastructure",
        type: "image",
        src: asset("images/office.webp"),
        aspectRatio: "4 / 3",
        description: "Sujal Play Industries office.",
        published: false,
        demo: true
    },

    {
        id: "gallery-009",
        title: "Manufacturing Showcase",
        category: "Manufacturing & Factory",
        type: "video",
        src: asset("videos/manufacturing.mp4"),
        poster: asset("images/video-cover.webp"),
        aspectRatio: "16 / 9",
        description: "A closer look at our manufacturing process.",
        published: false,
        demo: true
    }

];


/* =========================================
   REUSE PROJECT PHOTOGRAPHS
========================================= */

function getProjectMedia() {

    return getPublishedProjects().flatMap(
        (project) => {

            const images = [
                ...new Set([
                    project.cover,
                    ...(project.images || [])
                ].filter(Boolean))
            ];

            return images.map(
                (image, index) => ({

                    id: `${project.id}-image-${index}`,

                    title: project.title,

                    category: "Project Installations",

                    type: "image",

                    src: image,

                    aspectRatio:
                        index % 3 === 0
                            ? "4 / 3"
                            : index % 3 === 1
                                ? "3 / 4"
                                : "16 / 10",

                    description:
                        project.description || "",

                    client: project.client || "",

                    location: project.location || "",

                    projectSlug: project.slug,

                    published: project.published,

                    demo: project.demo

                })
            );

        }
    );

}


/* =========================================
   CENTRAL GALLERY DATA
========================================= */

export function getGalleryMedia() {

    const independentMedia =
        galleryMedia.filter(
            (item) =>
                item.published ||
                (import.meta.env.DEV && item.demo)
        );

    const combined = [
        ...independentMedia,
        ...getProjectMedia()
    ];

    const seen = new Set();

    return combined.filter((item) => {

        if (!item.src || seen.has(item.src)) {
            return false;
        }

        seen.add(item.src);

        return true;

    });

}
    