import { BrowserRouter, Routes, Route } from "react-router-dom";

import MainLayout from "../components/layout/MainLayout";

import Home from "../pages/Home";
import Products from "../pages/Products";
import Projects from "../pages/Projects";
import About from "../pages/About";
import Contact from "../pages/Contact";
import ProjectDetails from "../pages/ProjectDetails";
import Gallery from "../pages/Gallery";



import CategoryPage from "../pages/CategoryPage";
import ProductDetails from "../pages/ProductDetails";
import Enquiry from "../pages/Enquiry";

function AppRoutes() {
  return (
    <BrowserRouter>
    
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<Products />} />
          <Route
            path="/products"
            element={<Products />}
          />

          <Route
            path="/products/:category"
            element={<CategoryPage />}
          />

          <Route
            path="/products/:category/:productSlug"
            element={<ProductDetails />}
          />
          <Route
            path="/products/:category/:product"
            element={<ProductDetails />}
          />
          <Route
            path="/projects"
            element={<Projects />}
          />

          <Route
            path="/projects/:projectSlug"
            element={<ProjectDetails />}
          />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
        </Route>
        <Route
          path="/enquiry"
          element={<Enquiry />}
        />

      </Routes>
      
      

    </BrowserRouter>
  );
}

export default AppRoutes;