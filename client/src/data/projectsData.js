
const asset = (file) =>
    file ? `${import.meta.env.BASE_URL}projects/${file}` : "";

export const projectCategories = [
    "All Projects",
    "Educational Institutions",
    "Corporate & Industrial",
    "Public Parks",
    "Residential Communities",
    "Government Projects",
    "CSR Projects",
    "Commercial Spaces"
];

export const projects = [

    {
        id: "demo-project-01",
        slug: "community-playground",
        title: "Community Playground",
        client: "",
        category: "Residential Communities",
        location: "",
        year: "",
        cover: asset("project 2.png"),

        images: [
            asset("project1.png"),
            asset("project-01-02.webp"),
            asset("project-01-03.webp")
        ],

        description:
            "A recreational space concept combining playground equipment and opportunities for active play.",

        details:
            "A playground project showcasing how different equipment collections can be combined to create an engaging recreational environment.",

        equipment: [
            "Multiplay Equipment",
            "Outdoor Swings",
            "Playground Slides",
            "Kids' Climbers"
        ],

        featured: true,
        published: false,
        demo: true
    },

    {
        id: "demo-project-02",
        slug: "school-playground",
        title: "School Playground",
        client: "",
        category: "Educational Institutions",
        location: "",
        year: "",
        cover: asset("project-02.webp"),

        images: [
            asset("project-02.webp")
        ],

        description:
            "A playground concept focused on physical activity, recreation and learning.",

        details:
            "A recreational environment designed around opportunities for movement, interaction and active play.",

        equipment: [
            "Playground Slides",
            "Kids' Climbers",
            "See-Saws"
        ],

        featured: false,
        published: false,
        demo: true
    },

    {
        id: "demo-project-03",
        slug: "outdoor-fitness-park",
        title: "Outdoor Fitness Park",
        client: "",
        category: "Public Parks",
        location: "",
        year: "",
        cover: asset("project-03.webp"),

        images: [
            asset("project-03.webp")
        ],

        description:
            "An outdoor fitness space concept encouraging exercise and active lifestyles.",

        details:
            "Outdoor exercise equipment arranged to support recreational fitness activities in an open environment.",

        equipment: [
            "Outdoor Fitness Equipment",
            "Recreational Equipment"
        ],

        featured: false,
        published: false,
        demo: true
    },

    {
        id: "demo-project-04",
        slug: "corporate-recreation-space",
        title: "Corporate Recreation Space",
        client: "",
        category: "Corporate & Industrial",
        location: "",
        year: "",
        cover: asset("project-04.webp"),

        images: [
            asset("project-04.webp")
        ],

        description:
            "A recreational space concept for industrial and corporate environments.",

        details:
            "A combination of outdoor recreation and fitness solutions for workplace communities.",

        equipment: [
            "Outdoor Fitness Equipment",
            "Playground Equipment"
        ],

        featured: false,
        published: false,
        demo: true
    }

];


export function getPublishedProjects() {

    return projects.filter(
        (project) =>
            project.published ||
            (import.meta.env.DEV && project.demo)
    );

}


export function getProjectBySlug(slug) {

    return getPublishedProjects().find(
        (project) => project.slug === slug
    );

}
