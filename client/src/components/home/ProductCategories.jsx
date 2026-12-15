import playground from "../../assets/products/first.png";
import outdoor from "../../assets/products/first.png";
import indoor from "../../assets/products/first.png";
import adventure from "../../assets/products/first.png";
import sports from "../../assets/products/first.png";
import flooring from "../../assets/products/first.png";

const categories = [
    {
        title: "Playground Equipment",
        description:
            "Premium playground equipment designed for schools, parks and residential spaces.",
        image: playground,
    },
    {
        title: "Outdoor Fitness",
        description:
            "Outdoor gym equipment for healthy communities and fitness parks.",
        image: outdoor,
    },
    {
        title: "Indoor Play",
        description:
            "Creative indoor play systems for schools and activity centers.",
        image: indoor,
    },
    {
        title: "Adventure Play",
        description:
            "Rope climbing and adventure structures for exciting play experiences.",
        image: adventure,
    },
    {
        title: "Sports Equipment",
        description:
            "Sports infrastructure including basketball, volleyball and more.",
        image: sports,
    },
    {
        title: "Rubber Flooring",
        description:
            "Safe EPDM and rubber flooring solutions for playgrounds.",
        image: flooring,
    },
];

function ProductCategories() {
    return (
        <section className="py-28 bg-gray-50">
            <div className="max-w-7xl mx-auto px-6">

                {/* Section Heading */}

                <div className="text-center mb-20">

                    <p className="uppercase tracking-[5px] text-red-700 font-semibold">
                        Our Products
                    </p>

                    <h2 className="text-5xl font-black mt-5">
                        Explore Our Product Categories
                    </h2>

                    <p className="mt-6 max-w-3xl mx-auto text-gray-600 leading-8">
                        We manufacture premium playground and outdoor fitness
                        equipment that combines safety, durability and innovation.
                    </p>

                </div>

                {/* Cards */}

                <div className="grid lg:grid-cols-3 md:grid-cols-2 gap-10">

                    {categories.map((item, index) => (

                        <div
                            key={index}
                            className="group bg-white rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-500"
                        >

                            {/* Image */}

                            <div className="overflow-hidden">

                                <img
                                    src={item.image}
                                    alt={item.title}
                                    className="w-full h-72 object-cover group-hover:scale-110 transition duration-700"
                                />

                            </div>

                            {/* Content */}

                            <div className="p-8">

                                <span className="text-red-700 text-sm font-semibold uppercase tracking-wider">

                                    Product Category

                                </span>

                                <h3 className="text-2xl font-bold mt-3">

                                    {item.title}

                                </h3>

                                <p className="mt-4 text-gray-600 leading-7">

                                    {item.description}

                                </p>

                                <button className="mt-8 text-red-700 font-semibold hover:translate-x-2 transition duration-300">

                                    Explore Category →

                                </button>

                            </div>

                        </div>

                    ))}

                </div>

            </div>
        </section>
    );
}

export default ProductCategories;