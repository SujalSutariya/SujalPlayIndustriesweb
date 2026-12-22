import useLiquid from "./useLiquid";
import {
    useLayoutEffect,
    useState,
    useEffect,
    useRef
} from "react";

import {
    Link,
    NavLink,
    useLocation
} from "react-router-dom";

import {
    ChevronDown,
    ChevronRight,
    ArrowUpRight,
    ArrowRight,
    Menu,
    X,
    ClipboardList,
    FileText,
    Phone,
    Mail,
    Download
} from "lucide-react";

import {
    motion,
    AnimatePresence,
    useReducedMotion
} from "framer-motion";

import { productCategories } from "../../data/productCategories";

import {
    getEnquiryCount,
    subscribeToEnquiry
} from "../../utils/enquiry";

import { brand } from "../../config/brand";
import { company } from "../../config/company";

import "./Navbar.css";


/* =========================================
   DYNAMIC PRODUCT CATEGORIES
========================================= */

const categories = productCategories;

const slugify = (value) =>
    String(value || "")
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");

const getCategoryURL = (category) =>
    `/products/${category.slug || slugify(category.name)}`;

const getSubcategoryURL = (category, subcategory) => {

    const name =
        typeof subcategory === "string"
            ? subcategory
            : subcategory.name;

    const slug =
        typeof subcategory === "string"
            ? category.subSlugs?.[subcategory] || slugify(subcategory)
            : subcategory.slug || slugify(name);

    return `${getCategoryURL(category)}?collection=${encodeURIComponent(slug)}`;

};

// Only Outdoor Playground has nested navigation.
const isPlayground = (category) =>
    ["outdoor-playground", "outdoor-playground-equipment"].includes(
        slugify(category.slug || category.name)
    );

const playgroundCategory = categories.find(isPlayground);
const otherCategories = categories.filter(category => !isPlayground(category));
const subcategoryName = sub => typeof sub === "string" ? sub : sub.name;

const navigation = [
    { title: "Home", path: "/" },
    { title: "Projects", path: "/projects" },
    { title: "About", path: "/about" },
    { title: "Gallery", path: "/gallery" },
    { title: "Contact", path: "/contact" }
];



function ContactBar() {

    const whatsappNumber = String(
        company.whatsapp || ""
    ).replace(/\D/g, "");

    const phone =
        company.phone?.trim() ||
        company.alternatePhone?.trim() ||
        (
            /^91\d{10}$/.test(whatsappNumber)
                ? `+91 ${whatsappNumber.slice(2, 7)} ${whatsappNumber.slice(7)}`
                : ""
        );

    const email = company.email?.trim() || "";

    const phoneURL = phone
        ? `tel:${phone.replace(/[^\d+]/g, "")}`
        : "";

    return (

        <div className="spn-contact-bar">

            {/* LEFT SIDE — CONTACT DETAILS */}

            <div className="spn-contact-left">

                {phone && (
                    <a href={phoneURL}>
                        <Phone size={15} />
                        <span>{phone}</span>
                    </a>
                )}

                {phone && email && (
                    <span className="spn-contact-divider" />
                )}

                {email && (
                    <a href={`mailto:${email}`}>
                        <Mail size={15} />
                        <span>{email}</span>
                    </a>
                )}

            </div>


            {/* RIGHT SIDE — ACTION BUTTONS */}

            <div className="spn-contact-right">

                <ProfileButton />

                <Link
                    to="/contact"
                    className="spn-top-quote"
                >
                    Get Free Quote
                    <ArrowUpRight size={14} />
                </Link>

            </div>

        </div>

    );

}


/* =========================================
   BRAND LOGO
========================================= */

function BrandLogo() {

    const [failed, setFailed] =
        useState(false);

    return (

        <Link
            to="/"
            className="spn-brand"
            aria-label="Sujal Play Industries home"
        >

            {!failed && brand.logo ? (

                <img
                    src={brand.logo}
                    alt={brand.name}
                    onError={() => setFailed(true)}
                />

            ) : (

                <div className="spn-brand-fallback">

                    <strong>
                        <span>S</span>PI
                    </strong>

                    <small>
                        {brand.tagline}
                    </small>

                </div>

            )}

        </Link>

    );

}


/* =========================================
   COMPANY PROFILE BUTTON
========================================= */

function ProfileButton() {

    if (!brand.profileAvailable) {

        return (

            <Link
                to="/about"
                className="spn-profile-button"
            >
                Company Profile
            </Link>

        );

    }

    return (

        <a
            href={brand.companyProfile}
            target="_blank"
            rel="noopener noreferrer"
            className="spn-profile-button"
        >

            <FileText size={16} />

            Company Profile

        </a>

    );

}

/* =========================================
   ANIMATED CATALOGUE DOWNLOAD BUTTON
========================================= */

function CatalogueButton() {

    const available = Boolean(
        brand.catalogueAvailable && brand.catalogue
    );

    const label = available
        ? "Download Catalogue"
        : "Explore Catalogue";

    const content = (

        <>

            <span className="spn-catalogue-icon">

                <Download
                    size={21}
                    strokeWidth={1.8}
                />

            </span>

            <span className="spn-catalogue-label">

                <span>{label}</span>

            </span>

        </>

    );

    if (!available) {

        return (

            <Link
                to="/products"
                className="spn-catalogue-button"
                aria-label={label}
                title={label}
            >

                {content}

            </Link>

        );

    }

    return (

        <a
            href={brand.catalogue}
            download="Sujal-Play-Industries-Catalogue.pdf"
            className="spn-catalogue-button"
            aria-label={label}
            title={label}
        >

            {content}

        </a>

    );

}


/* =========================================
   ENQUIRY COUNTER
========================================= */

function EnquiryButton() {

    const [count, setCount] =
        useState(() => getEnquiryCount());

    useEffect(() => {

        const sync = () =>
            setCount(getEnquiryCount());

        sync();

        const unsubscribe =
            subscribeToEnquiry(sync);

        return () => {

            if (typeof unsubscribe === "function") {
                unsubscribe();
            }

        };

    }, []);

    return (

        <Link
            to="/enquiry"
            className="spn-enquiry-button"
            aria-label={`My enquiry: ${count} selected products`}
            title="My Enquiry"
        >

            <ClipboardList
                size={23}
                strokeWidth={1.7}
            />

            {count > 0 && (

                <span className="spn-enquiry-count">
                    {count > 99 ? "99+" : count}
                </span>

            )}

        </Link>

    );

}


/* =========================================
   DESKTOP MEGA MENU
========================================= */

function MegaMenu({ onClose }) {

    const reduced = useReducedMotion();

    return (

        <motion.div
            id="spi-products-mega-menu"
            className="spn-mega-menu"
            initial={
                reduced
                    ? false
                    : { opacity: 0, y: -8 }
            }
            animate={{
                opacity: 1,
                y: 0
            }}
            exit={{
                opacity: 0,
                y: -8
            }}
            transition={{
                duration: reduced ? 0 : .22
            }}
        >

            <div className="spn-mega-heading">

                <div>

                    <p>OUR PRODUCT RANGE</p>

                    <h2>
                        Explore Our Collections.
                    </h2>

                </div>

                <Link
                    to="/products"
                    onClick={onClose}
                >
                    View All Products
                    <ArrowUpRight size={18} />
                </Link>

            </div>

            <div className={`spn-mega-grid spn-mega-compact ${playgroundCategory ? "has-playground" : ""}`}>
                {playgroundCategory && (
                    <div className="spn-mega-category spn-playground-panel">
                        <Link className="spn-category-heading" to={getCategoryURL(playgroundCategory)} onClick={onClose}>
                            <span className="spn-category-number">01</span>
                            <strong>{playgroundCategory.name}</strong>
                            <ArrowUpRight size={16} />
                        </Link>
                        <div className="spn-subcategories">
                            {(playgroundCategory.subcategories || []).map((sub, index) => (
                                <Link key={index} to={getSubcategoryURL(playgroundCategory, sub)} onClick={onClose}>
                                    {subcategoryName(sub)} <ChevronRight size={14} />
                                </Link>
                            ))}
                            <Link className="spn-category-all" to={getCategoryURL(playgroundCategory)} onClick={onClose}>Explore Collection <ArrowRight size={13} /></Link>
                        </div>
                    </div>
                )}
                <div className="spn-direct-categories">
                    {otherCategories.map((category, index) => (
                        <Link className="spn-direct-category" key={category.id || category.slug || category.name} to={getCategoryURL(category)} onClick={onClose}>
                            <span className="spn-category-number">{String(index + (playgroundCategory ? 2 : 1)).padStart(2, "0")}</span>
                            <strong>{category.name}</strong>
                            <ArrowUpRight size={16} />
                        </Link>
                    ))}
                </div>
            </div>

            <div className="spn-mega-footer">

                <div>

                    <ClipboardList size={25} />

                    <div>

                        <strong>
                            Planning a complete project?
                        </strong>

                        <p>
                            Request a customized quotation
                            for your requirements.
                        </p>

                    </div>

                </div>

                <Link
                    to="/contact"
                    onClick={onClose}
                >
                    Discuss Your Project
                    <ArrowUpRight size={17} />
                </Link>

            </div>

        </motion.div>

    );

}


/* =========================================
   MOBILE MENU
========================================= */

function MobileMenu({ onClose }) {
    const {pathname}=useLocation()
    const here = pathname.startsWith("/products")
    const menu=useRef(null)
    useLiquid(menu,pathname,true)

    const [productsOpen, setProductsOpen] =
        useState(false);

    const [activeCategory, setActiveCategory] =
        useState(null);

    const reduced = useReducedMotion();

    return (

        <motion.div
            ref={menu} id="spi-mobile-menu"
            className="spn-mobile-menu"
            initial={
                reduced
                    ? false
                    : { opacity: 0, y: -12 }
            }
            animate={{
                opacity: 1,
                y: 0
            }}
            exit={{
                opacity: 0,
                y: -12
            }}
            transition={{
                duration: reduced ? 0 : .22
            }}
        >

            <canvas className="water" aria-hidden="true"/>
            <NavLink
                to="/"
                end
                onClick={pathname==="/"?onClose:undefined}
                className="spn-mobile-link"
            >
                Home
                <ChevronRight size={18} />
            </NavLink>

            <button
                type="button"
                className={here?"spn-mobile-link spnCurrent":"spn-mobile-link"}
                aria-expanded={productsOpen}
                onClick={() =>
                    setProductsOpen((current) => !current)
                }
            >

                Products

                <ChevronDown
                    size={19}
                    className={
                        productsOpen
                            ? "spn-rotate"
                            : ""
                    }
                />

            </button>

            {productsOpen && (

                <div className="spn-mobile-products">

                    <Link
                        to="/products"
                        onClick={onClose}
                        className="spn-mobile-view-all"
                    >
                        View All Products
                        <ArrowUpRight size={16} />
                    </Link>

                    {categories.map((category, index) => (
                        <div key={category.id || category.slug || category.name}>
                            {isPlayground(category) && category.subcategories?.length ? (
                                <>
                                    <button type="button" className="spn-mobile-category" aria-expanded={activeCategory === index} onClick={() => setActiveCategory(activeCategory === index ? null : index)}>
                                        {category.name}<ChevronDown size={16} className={activeCategory === index ? "spn-rotate" : ""} />
                                    </button>
                                    {activeCategory === index && (
                                        <div className="spn-mobile-subcategories">
                                            <Link to={getCategoryURL(category)} onClick={onClose}>Explore Collection</Link>
                                            {category.subcategories.map((sub, i) => (
                                                <Link key={i} to={getSubcategoryURL(category, sub)} onClick={onClose}>{subcategoryName(sub)}</Link>
                                            ))}
                                        </div>
                                    )}
                                </>
                            ) : (
                                <Link className="spn-mobile-category spn-mobile-direct" to={getCategoryURL(category)} onClick={onClose}>
                                    {category.name}<ArrowUpRight size={16} />
                                </Link>
                            )}
                        </div>
                    ))}

                </div>

            )}

            {navigation.slice(1).map((item) => (

                <NavLink
                    key={item.path}
                    to={item.path}
                    onClick={pathname===item.path?onClose:undefined}
                    className="spn-mobile-link"
                >

                    {item.title}

                    <ChevronRight size={18} />

                </NavLink>

            ))}

            <div className="spn-mobile-actions">

                <Link
                    to="/enquiry"
                    onClick={onClose}
                    className="spn-mobile-enquiry"
                >

                    <ClipboardList size={19} />

                    My Enquiry

                    <ArrowUpRight size={17} />

                </Link>

                <ProfileButton />

                <Link
                    to="/contact"
                    onClick={onClose}
                    className="spn-quote-button"
                >
                    Get Free Quote
                    <ArrowUpRight size={19} />
                </Link>

            </div>

        </motion.div>

    );

}


/* =========================================
   MAIN NAVBAR
========================================= */

export default function Navbar() {    const location = useLocation();

    const navbarRef = useRef(null);

    const productButtonRef = useRef(null);

    const menuButtonRef = useRef(null);

    const [megaOpen, setMegaOpen] =
        useState(false);

    const [mobileOpen, setMobileOpen] =
        useState(false);

    const [scrolled, setScrolled] =
        useState(false);

    const [navHidden, setNavHidden] = useState(false);

    const isProductsPage =
        location.pathname.startsWith("/products");


    const closeMenus = () => {

        setMegaOpen(false);

        setMobileOpen(false);

    };


    const rail = useRef(null)
    useLayoutEffect(()=>{
        setMegaOpen(false)
        setNavHidden(false)
        if(!mobileOpen)return
        const id=setTimeout(()=>setMobileOpen(false),matchMedia("(prefers-reduced-motion: reduce)").matches?0:485)
        return ()=>clearTimeout(id)
    },[location.pathname,location.search])
    useLiquid(rail,location.pathname)

    /* SMART SCROLL DETECTION */

    useEffect(() => {

        let lastY = Math.max(
            0,
            window.scrollY
        );

        let frame = 0;

        const update = () => {

            const currentY = Math.max(
                0,
                window.scrollY
            );

            const difference =
                currentY - lastY;

            setScrolled(currentY > 4);

            // Always visible near the top.
            if (currentY <= 180) {

                setNavHidden(false);

                lastY = currentY;

            }

            // Keep visible while a menu is open.
            else if (megaOpen || mobileOpen) {

                setNavHidden(false);

                lastY = currentY;

            }

            // Hide while scrolling down.
            else if (difference > 8) {

                setNavHidden(true);

                lastY = currentY;

            }

            // Reveal while scrolling up.
            else if (difference < -8) {

                setNavHidden(false);

                lastY = currentY;

            }

            frame = 0;

        };

        const handleScroll = () => {

            if (!frame) {

                frame =
                    window.requestAnimationFrame(
                        update
                    );

            }

        };

        window.addEventListener(
            "scroll",
            handleScroll,
            { passive: true }
        );

        handleScroll();

        return () => {

            window.removeEventListener(
                "scroll",
                handleScroll
            );

            window.cancelAnimationFrame(frame);

        };

    }, [megaOpen, mobileOpen, location.pathname]);


    /* OUTSIDE CLICK AND ESCAPE */

    useEffect(() => {

        const handleOutside = (event) => {

            if (
                navbarRef.current &&
                !navbarRef.current.contains(event.target)
            ) {

                closeMenus();

            }

        };

        const handleEscape = (event) => {

            if (event.key !== "Escape") return;

            if (megaOpen) {
                productButtonRef.current?.focus();
            }

            if (mobileOpen) {
                menuButtonRef.current?.focus();
            }

            closeMenus();

        };

        document.addEventListener(
            "pointerdown",
            handleOutside
        );

        document.addEventListener(
            "keydown",
            handleEscape
        );

        return () => {

            document.removeEventListener(
                "pointerdown",
                handleOutside
            );

            document.removeEventListener(
                "keydown",
                handleEscape
            );

        };

    }, [megaOpen, mobileOpen, location.pathname]);


    /* CLOSE MENUS WHEN SCREEN SIZE CHANGES */

    useEffect(() => {

        const media =
            window.matchMedia("(min-width: 1200px)");

        const handleChange = () => {

            closeMenus();

        };

        media.addEventListener(
            "change",
            handleChange
        );

        return () => {

            media.removeEventListener(
                "change",
                handleChange
            );

        };

    }, []);


    return (

        <header
            ref={navbarRef}
            className={`spn-header spn43 ${scrolled || location.pathname !== "/" ? "is-scrolled" : ""} ${navHidden ? "is-hidden" : ""}`}
            onFocusCapture={() => setNavHidden(false)}
        >

            <div className="spn-shell">

                <ContactBar />

                <div className="spn-main">

                    <BrandLogo />

                    <nav
                        ref={rail} className="spn-desktop-nav"
                        aria-label="Main navigation"
                    >

                        <canvas className="water" aria-hidden="true"/><NavLink to="/" end>
                            Home
                        </NavLink>

                        <div className={'spnGroup'+(isProductsPage?' selected':'')}>
                            <NavLink to="/products" onClick={()=>setMegaOpen(false)}>Products</NavLink>
                            <button ref={productButtonRef} type="button" aria-label="Product categories"
                                aria-expanded={megaOpen} aria-controls="spi-products-mega-menu"
                                onClick={()=>setMegaOpen(v=>!v)}>
                                <ChevronDown size={15} className={megaOpen?'spn-rotate':''}/>
                            </button>
                        </div>

                        {navigation.slice(1).map((item) => (

                            <NavLink
                                key={item.path}
                                to={item.path}
                            >

                                {item.title}

                            </NavLink>

                        ))}

                    </nav>

                    <div className="spn-actions">

                        <CatalogueButton />
                        <EnquiryButton />

                        <button
                            ref={menuButtonRef}
                            type="button"
                            className="spn-mobile-toggle"
                            aria-label={
                                mobileOpen
                                    ? "Close navigation"
                                    : "Open navigation"
                            }
                            aria-expanded={mobileOpen}
                            aria-controls="spi-mobile-menu"
                            onClick={() =>
                                setMobileOpen(
                                    (current) => !current
                                )
                            }
                        >

                            {mobileOpen
                                ? <X size={27} />
                                : <Menu size={27} />}

                        </button>

                    </div>

                </div>

                <AnimatePresence>

                    {megaOpen && (
                        <MegaMenu onClose={closeMenus} />
                    )}

                </AnimatePresence>

                <AnimatePresence>

                    {mobileOpen && (
                        <MobileMenu onClose={closeMenus} />
                    )}

                </AnimatePresence>

            </div>

        </header>

    );

}
