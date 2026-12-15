import { Link } from "react-router-dom";

import playground from "../../assets/products/multy.png";
import fitness from "../../assets/products/slide.png";
import indoor from "../../assets/products/swing.png";
import sports from "../../assets/products/seven.png";
import adventure from "../../assets/products/fifth.png";
import flooring from "../../assets/products/fourth.png";

const categories = [
  {
    title: "Outdoor Playground",
    image: playground,   
    description:
      "Premium playground equipment designed for schools, parks and residential communities.",
    path: "/products/outdoor-playground",
  },
  {
    title: "Outdoor Fitness",
    image: fitness,
    description:
      "High-quality outdoor gym equipment for public parks and fitness zones.",
    path: "/products/outdoor-fitness",
  },
  {
    title: "Indoor Play",
    image: indoor,
    description:
      "Creative indoor play systems for schools, malls and activity centers.",
    path: "/products/indoor-play",
  },
  {
    title: "Sports Equipment",
    image: sports,
    description:
      "Professional sports equipment for schools and playgrounds.",
    path: "/products/sports",
  },
  {
    title: "Adventure Park",
    image: adventure,
    description:
      "Adventure play structures for exciting outdoor experiences.",
    path: "/products/adventure",
  },
  {
    title: "Rubber Flooring",
    image: flooring,
    description:
      "Premium EPDM rubber flooring for maximum child safety.",
    path: "/products/flooring",
  },
];

function CategoryCards() {
  return (
    <section className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-6">

        <div className="text-center mb-16">
          <p className="uppercase tracking-[4px] text-red-700 font-semibold">
            Categories
          </p>

          <h2 className="text-5xl font-black mt-4">
            Explore Our Product Categories
          </h2>

          <p className="text-gray-600 mt-6 max-w-3xl mx-auto">
            Discover our wide range of playground and outdoor fitness
            equipment designed with safety, durability and innovation.
          </p>
        </div>

        <div className="space-y-10">

          {categories.map((item) => (

            <Link
              key={item.title}
              to={item.path}
              className="group block"
            >

              <div className="relative overflow-hidden rounded-3xl h-[420px]">

                <img
                  src={item.image}
                  alt={item.title}
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition duration-700"
                />

                <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent"></div>

                <div className="relative z-10 h-full flex items-center">

                  <div className="max-w-xl px-14">

                    <span className="text-red-400 uppercase tracking-[5px] text-sm">
                      Premium Category
                    </span>

                    <h3 className="text-white text-5xl font-black mt-5">
                      {item.title}
                    </h3>

                    <p className="text-gray-200 mt-6 leading-8 text-lg">
                      {item.description}
                    </p>

                    <button className="mt-10 px-8 py-4 rounded-full bg-red-700 hover:bg-red-800 transition text-white font-semibold">
                      Explore Category →
                    </button>

                  </div>

                </div>

              </div>

            </Link>

          ))}

        </div>

      </div>
    </section>
  );
}

export default CategoryCards;