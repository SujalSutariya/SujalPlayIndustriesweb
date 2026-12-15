import React from "react";
import { useParams } from "react-router-dom";
import products from "../../data/products";

function SubCategorySidebar({ activeSub, setActiveSub }) {
  const { category: categorySlug } = useParams();
  const currentCategory = products.find((p) => p.slug === categorySlug);

  if (!currentCategory) {
    return (
      <aside className="w-full bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
        <h3 className="text-lg font-bold mb-4 text-gray-800">Categories</h3>
        <p className="text-gray-500 text-sm">Category not found</p>
      </aside>
    );
  }

  return (
    <aside className="w-full bg-white p-6 rounded-2xl border border-gray-100 shadow-sm h-fit sticky top-24">
      <h3 className="text-lg font-bold mb-4 text-gray-900 pb-3 border-b border-gray-100 uppercase tracking-wider text-xs">
        Sub categories
      </h3>
      <ul className="space-y-2">
        <li>
          <button
            className={`w-full text-left py-2.5 px-4 rounded-xl transition-all text-sm font-semibold flex items-center justify-between ${
              activeSub === null
                ? "bg-red-700 text-white shadow-sm"
                : "text-gray-600 hover:bg-red-50 hover:text-red-700"
            }`}
            onClick={() => setActiveSub(null)}
          >
            <span>All Products</span>
            {activeSub === null && <span className="text-xs">✓</span>}
          </button>
        </li>
        {currentCategory.subcategories?.map((sub, idx) => {
          const isActive = activeSub === sub;
          return (
            <li key={idx}>
              <button
                className={`w-full text-left py-2.5 px-4 rounded-xl transition-all text-sm font-semibold flex items-center justify-between ${
                  isActive
                    ? "bg-red-700 text-white shadow-sm"
                    : "text-gray-600 hover:bg-red-50 hover:text-red-700"
                }`}
                onClick={() => setActiveSub(isActive ? null : sub)}
              >
                <span>{sub}</span>
                {isActive && <span className="text-xs">✓</span>}
              </button>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}

export default SubCategorySidebar;
