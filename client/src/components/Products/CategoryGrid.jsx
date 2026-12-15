import products from "../../data/products";

function CategoryGrid() {
  return (
    <div className="lg:col-span-3 grid md:grid-cols-2 xl:grid-cols-3 gap-8">
      {products.map((item) => (
        <div
          key={item.id}
          className="bg-white rounded-2xl shadow-md hover:shadow-xl transition duration-300 overflow-hidden"
        >
          <div className="h-56 bg-gray-200 flex items-center justify-center">
            <span className="text-gray-500">Image</span>
          </div>

          <div className="p-6">
            <h3 className="text-2xl font-bold">{item.category}</h3>

            <p className="mt-3 text-gray-600">
              {item.description}
            </p>

            <button className="mt-6 text-red-700 font-semibold hover:translate-x-2 transition">
              Explore →
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

export default CategoryGrid;