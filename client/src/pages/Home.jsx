import Navbar from "../components/layout/Navbar";
import Hero from "../components/home/Hero";
import Trusted from "../components/home/Trusted";
import About from "../components/home/About";
import ProductCategories from "../components/home/ProductCategories";
import Manufacturing from "../components/home/Manufacturing";
import WhyChoose from "../components/home/WhyChoose";
import FeaturedProjects from "../components/home/FeaturedProjects";
import BrochureCTA from "../components/home/BrochureCTA";
import ContactCTA from "../components/home/ContactCTA";
import Footer from "../components/layout/Footer";
import PageTransition from "../components/common/PageTransition";


function Home() {
  return (
    <>
      <PageTransition />
      
      <Hero />
      <Trusted />
      <About />
      <ProductCategories />
      <Manufacturing />
      <WhyChoose />
      <FeaturedProjects />
      <BrochureCTA />
      <ContactCTA />
      
    </>
  );
}

export default Home;