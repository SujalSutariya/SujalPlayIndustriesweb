import ProductHero from "../components/Products/ProductHero";
import Breadcrumb from "../components/Products/Breadcrumb";
import SearchBar from "../components/Products/SearchBar";
import FilterBar from "../components/Products/FilterBar";
import CategoryCards from "../components/Products/CategoryCards";

function Products() {
  return (
    <>
      <ProductHero />
      <Breadcrumb />
      <SearchBar />
      <FilterBar />
      <CategoryCards />
    </>
  );
}

export default Products;