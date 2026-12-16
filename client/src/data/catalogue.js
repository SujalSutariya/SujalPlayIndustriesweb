import playground from "../assets/products/multy.png";
import fitness from "../assets/products/seven.png";
import climber from "../assets/products/fifth.png";
import swings from "../assets/products/swing.png";
import slides from "../assets/products/slide.png";

export const slugify = (value) =>
    value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

export const subcategoryImages = {
    "multiplay-stations": playground,
    "slides": slides,
    "swings": swings,
    "climbers": climber,
    "single-station-equipment": fitness,
};

export const catalogue = [
    {
        id: "demo-001",
        name: "Multiplay Station",
        code: "",
        slug: "multiplay-station",
        category: "outdoor-playground",
        subcategory: "multiplay-stations",
        image: playground,
        images: [playground],
        description:
            "Explore our multiplay equipment collection.",
        specifications: {},
        featured: true,
        published: true
    },
    {
        id: "demo-002",
        name: "Outdoor Slide",
        code: "",
        slug: "outdoor-slide",
        category: "outdoor-playground",
        subcategory: "slides",
        image: slides,
        images: [slides],
        description:
            "Explore our outdoor playground slide collection.",
        specifications: {},
        featured: false,
        published: true
    },
    {
        id: "demo-003",
        name: "Outdoor Swing",
        code: "",
        slug: "outdoor-swing",
        category: "outdoor-playground",
        subcategory: "swings",
        image: swings,
        images: [swings],
        description:
            "Explore our outdoor swing equipment.",
        specifications: {},
        featured: false,
        published: true
    },
    {
        id: "demo-004",
        name: "Outdoor Climber",
        code: "",
        slug: "outdoor-climber",
        category: "outdoor-playground",
        subcategory: "climbers",
        image: climber,
        images: [climber],
        description:
            "Explore our climbing equipment collection.",
        specifications: {},
        featured: false,
        published: true
    },
    {
        id: "demo-005",
        name: "Outdoor Fitness Equipment",
        code: "",
        slug: "outdoor-fitness-equipment",
        category: "outdoor-fitness",
        subcategory: "single-station-equipment",
        image: fitness,
        images: [fitness],
        description:
            "Explore our outdoor exercise equipment.",
        specifications: {},
        featured: true,
        published: true
    }
];

export function getCategoryProducts(categorySlug) {
    return catalogue.filter(
        (product) =>
            product.category === categorySlug &&
            product.published
    );
}

export function getSubcategoryProducts(
    categorySlug,
    subcategorySlug
) {
    return getCategoryProducts(categorySlug).filter(
        (product) =>
            product.subcategory === subcategorySlug
    );
}
export function getProductBySlug(categorySlug, productSlug) {
    return catalogue.find(
        (product) =>
            product.category === categorySlug &&
            product.slug === productSlug &&
            product.published
    );
}