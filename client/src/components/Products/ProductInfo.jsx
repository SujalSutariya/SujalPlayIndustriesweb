import React from "react";
import { useParams } from "react-router-dom";
import products from "../../data/products";

function ProductInfo() {
  const { category, product } = useParams();

  const currentCategory = products.find((p) => p.slug === category);
  const matchedSubcategory = currentCategory?.subcategories?.find(
    (sub) => sub.toLowerCase().replace(/\s+/g, "-") === product
  );

  const productName = matchedSubcategory || (product ? product.split("-").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ") : "Product");
  const categoryName = currentCategory?.category || "Products";

  return (
    <div>
      <p className="uppercase tracking-[5px] text-red-700 font-bold text-sm">
        {categoryName}
      </p>

      <h1 className="text-5xl font-black mt-4 text-gray-900">
        Premium {productName}
      </h1>

      <p className="text-gray-600 mt-8 leading-8 text-base">
        Our premium galvanized steel {productName.toLowerCase()} is designed with safety, 
        durability, and innovation in mind. Certified to meet international manufacturing 
        standards, it is built to provide years of dependable service for schools, parks, 
        townships, and public spaces.
      </p>

      <button className="mt-10 px-8 py-4 rounded-full bg-red-700 text-white font-bold hover:bg-red-800 transition duration-300 shadow-md hover:shadow-lg">
        Get Quote
      </button>
    </div>
  );
}

export default ProductInfo;