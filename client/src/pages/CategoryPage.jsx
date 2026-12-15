import React, { useState } from "react";
import CategoryHero from "../components/Products/CategoryHero";
import SubCategorySidebar from "../components/Products/SubCategorySidebar";
import ProductGrid from "../components/Products/ProductGrid";

function CategoryPage() {
  const [selectedSub, setSelectedSub] = useState(null);

  return (
    <>
      <CategoryHero />

      <section className="max-w-7xl mx-auto px-6 py-20">

        <div className="grid lg:grid-cols-4 gap-10">

          <SubCategorySidebar activeSub={selectedSub} setActiveSub={setSelectedSub} />

          <ProductGrid activeSub={selectedSub} />

        </div>

      </section>
    </>
  );
}

export default CategoryPage;