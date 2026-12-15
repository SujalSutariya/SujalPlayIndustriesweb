import Breadcrumb from "../components/Products/Breadcrumb";
import ProductGallery from "../components/Products/ProductGallery";
import ProductInfo from "../components/Products/ProductInfo";
import ProductSpecifications from "../components/Products/ProductSpecifications";
import ProductFeatures from "../components/Products/ProductFeatures";
import RelatedProducts from "../components/Products/RelatedProducts";
import InquiryCard from "../components/Products/InquiryCard";

function ProductDetails() {
  return (
    <>
      <Breadcrumb />

      <section className="max-w-7xl mx-auto px-6 py-20">

        <div className="grid lg:grid-cols-2 gap-16">

          <ProductGallery />

          <ProductInfo />

        </div>

      </section>

      <ProductSpecifications />

      <ProductFeatures />

      <RelatedProducts />

      <InquiryCard />

    </>
  );
}

export default ProductDetails;