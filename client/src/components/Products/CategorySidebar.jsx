import React from "react";

const categories = [
  "Playground Equipment",
  "Outdoor Fitness",
  "Indoor Play",
  "Adventure Play",
  "Sports Equipment",
  "Rubber Flooring"
];

function CategorySidebar() {
  return (
    <aside className="w-full">
      <h3 className="text-xl font-bold mb-6 text-gray-800 pb-2 border-b">
        Categories
      </h3>
      <ul className="space-y-3">
        {categories.map((category, idx) => (
          <li key={idx}>
            <button className="w-full text-left py-2 px-4 rounded-lg hover:bg-red-50 hover:text-red-700 transition font-medium text-gray-600">
              {category}
            </button>
          </li>
        ))}
      </ul>
    </aside>
  );
}

export default CategorySidebar;
