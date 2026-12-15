import React from "react";
import { Link, useParams } from "react-router-dom";
import products from "../../data/products";

function Breadcrumb() {
  const { category, product } = useParams();

  const currentCategory = products.find((p) => p.slug === category);
  const matchedSubcategory = currentCategory?.subcategories?.find(
    (sub) => sub.toLowerCase().replace(/\s+/g, "-") === product
  );

  const categoryName = currentCategory?.category;
  const productName = matchedSubcategory || (product ? product.split("-").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ") : "");

  return (
    <section className="bg-gray-50 border-b border-gray-100 py-4">
      <div className="max-w-7xl mx-auto px-6 text-sm flex items-center text-gray-500 font-medium">
        <Link to="/" className="hover:text-red-700 transition-colors">
          Home
        </Link>

        <span className="mx-2.5 text-gray-300">/</span>

        {category ? (
          <Link to="/products" className="hover:text-red-700 transition-colors">
            Products
          </Link>
        ) : (
          <span className="text-gray-800">Products</span>
        )}

        {category && (
          <>
            <span className="mx-2.5 text-gray-300">/</span>
            {product ? (
              <Link
                to={`/products/${category}`}
                className="hover:text-red-700 transition-colors"
              >
                {categoryName || category}
              </Link>
            ) : (
              <span className="text-gray-800 font-semibold">{categoryName || category}</span>
            )}
          </>
        )}

        {product && (
          <>
            <span className="mx-2.5 text-gray-300">/</span>
            <span className="text-gray-800 font-semibold">{productName}</span>
          </>
        )}
      </div>
    </section>
  );
}

export default Breadcrumb;