
import playground from "../assets/products/multy.png";
import fitness from "../assets/products/seven.png";
import climber from "../assets/products/fifth.png";

const asset = (file) =>
    file ? `${import.meta.env.BASE_URL}home/${file}` : "";

export const productCategories = [
    {
        id: 1,
        name: "Outdoor Playground",
        slug: "outdoor-playground",
        number: "01",
        image: playground,
        theme: "playground",
        description:
            "Create joyful outdoor spaces with equipment designed for active play and recreation.",
        subcategories: [
            "Multiplay Stations",
            "Slides",
            "Swings",
            "Climbers",
            "See-Saws",
            "Merry-Go-Rounds",
            "Exercise Equipment",
            "Garden Equipment"
            
        ]
    },
    {
        id: 2,
        name: "Outdoor Fitness",
        slug: "outdoor-fitness",
        number: "02",
        image: fitness,
        theme: "fitness",
        description:
            "Outdoor exercise equipment for active and healthier communities.",
        subcategories: [
            "Single Station Equipment",
            "Double Station Equipment",
            "Multi Station Equipment"
        ]
    },
    {
        id: 3,
        name: "Indoor Play",
        slug: "indoor-play",
        number: "03",
        image: asset(""),
        theme: "indoor",
        description:
            "Engaging indoor play solutions for recreational and activity spaces.",
        subcategories: [
            "Soft Play",
            "Indoor Slides",
            "Activity Equipment"
        ]
    },
    {
        id: 4,
        name: "Adventure Play",
        slug: "adventure",
        number: "04",
        image: climber,
        theme: "adventure",
        description:
            "Exciting climbing and adventure experiences that encourage movement.",
        subcategories: [
            "Track Rides",
            "Rope Climbers",
            "Adventure Structures"
        ]
    },
    {
        id: 5,
        name: "Sports Equipment",
        slug: "sports",
        number: "05",
        image: asset(""),
        theme: "sports",
        description:
            "Equipment for outdoor sports, recreation and active lifestyles.",
        subcategories: [
            "Basketball",
            "Football",
            "Recreation Equipment"
        ]
    },
    {
        id: 6,
        name: "Rubber Flooring",
        slug: "rubber-flooring",
        number: "06",
        image: asset(""),
        theme: "flooring",
        description:
            "Functional and colourful flooring solutions for recreational spaces.",
        subcategories: [
            "EPDM Flooring",
            "Rubber Tiles",
            "Safety Surfaces"
        ]
    }
];
