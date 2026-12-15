import { useParams } from "react-router-dom";

function CategoryHero() {
  const { category } = useParams();

  const formatCategory = (text) => {
    return text
      ?.split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  return (
    <section className="relative pt-40 pb-28 bg-gradient-to-r from-red-700 via-red-800 to-red-900 overflow-hidden">

      {/* Background Decoration */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl"></div>
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-black/10 rounded-full blur-3xl"></div>

      <div className="relative max-w-7xl mx-auto px-6">

        <p className="uppercase tracking-[6px] text-red-200 font-semibold">
          Product Category
        </p>

        <h1 className="text-5xl lg:text-7xl font-black text-white mt-6">
          {formatCategory(category)}
        </h1>

        <p className="text-red-100 text-lg lg:text-xl mt-8 max-w-3xl leading-8">
          Explore our premium range of{" "}
          <span className="font-semibold text-white">
            {formatCategory(category)}
          </span>{" "}
          designed with safety, durability, innovation and international
          manufacturing standards for schools, parks, townships and public
          spaces.
        </p>

        <div className="flex flex-wrap gap-4 mt-12">

          <button className="px-8 py-4 bg-white text-red-700 rounded-full font-semibold hover:scale-105 transition duration-300">
            Browse Products
          </button>

          <button className="px-8 py-4 border border-white text-white rounded-full hover:bg-white hover:text-red-700 transition duration-300">
            Download Catalogue
          </button>

        </div>

      </div>

    </section>
  );
}

export default CategoryHero;