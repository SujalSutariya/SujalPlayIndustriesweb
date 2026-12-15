import React from "react";
import { useParams, Link } from "react-router-dom";
import products from "../../data/products";

function ProductGrid({ activeSub }) {
  const { category: categorySlug } = useParams();
  const currentCategory = products.find((p) => p.slug === categorySlug);

  if (!currentCategory) {
    return (
      <div className="lg:col-span-3 text-center py-12">
        <h3 className="text-2xl font-bold text-gray-800">No products found</h3>
        <p className="text-gray-500 mt-2">The requested category does not exist.</p>
      </div>
    );
  }

  // Generate mock products based on the subcategories
  let mockProducts = currentCategory.subcategories?.map((sub, index) => {
    const slug = sub.toLowerCase().replace(/\s+/g, "-");
    return {
      id: `${currentCategory.id}-${index}`,
      name: `${sub}`,
      description: `High-quality, durable and safe ${sub.toLowerCase()} designed for commercial and public installations. Built to withstand extensive use and harsh weather conditions.`,
      path: `/products/${categorySlug}/${slug}`,
      image: currentCategory.image,
      subcategory: sub
    };
  }) || [];

  // Filter products by selected subcategory if activeSub is set
  if (activeSub) {
    mockProducts = mockProducts.filter((product) => product.subcategory === activeSub);
  }

  return (
    <div className="lg:col-span-3">
      {mockProducts.length === 0 ? (
        <div className="text-center py-16 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
          <p className="text-gray-500 text-lg">No products found for this subcategory.</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-8">
          {mockProducts.map((product) => (
            <div
              key={product.id}
              className="group bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col justify-between"
            >
              <div>
                {/* Product Image Holder */}
                <div className="h-60 bg-gray-50 relative overflow-hidden flex items-center justify-center border-b border-gray-100">
                  {product.image ? (
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="text-gray-400 font-medium">No Image Available</div>
                  )}
                  <div className="absolute top-4 left-4 bg-red-700 text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                    Premium
                  </div>
                </div>

                {/* Product Info */}
                <div className="p-6">
                  <h3 className="text-xl font-bold text-gray-900 group-hover:text-red-700 transition-colors duration-200">
                    {product.name}
                  </h3>
                  <p className="mt-3 text-gray-600 text-sm leading-relaxed line-clamp-3">
                    {product.description}
                  </p>
                </div>
              </div>

              {/* Actions */}
              <div className="px-6 pb-6 pt-0">
                <Link
                  to={product.path}
                  className="w-full py-3 bg-gray-50 group-hover:bg-red-700 text-gray-700 group-hover:text-white rounded-xl font-semibold flex items-center justify-center transition-all duration-300 text-sm border border-gray-100 group-hover:border-red-700"
                >
                  View Details
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default ProductGrid;
