
import { useState } from "react";

import { Link } from "react-router-dom";

import {
    ArrowUpRight,
    ArrowUp,
    ArrowRight,
    MapPin,
    Phone,
    Mail,
    MessageCircle,
    Navigation
} from "lucide-react";

import * as categoryData from "../../data/productCategories";

import {
    company,
    companyLocation,
    getWhatsAppURL
} from "../../config/company";

import { brand } from "../../config/brand";

import "./Footer.css";


const categorySource =
    categoryData.productCategories ||
    categoryData.categories ||
    categoryData.default ||
    [];

const categories = Array.isArray(categorySource)
    ? categorySource
    : [];

const quickLinks = [
    { name: "Home", url: "/" },
    { name: "About Us", url: "/about" },
    { name: "Our Projects", url: "/projects" },
    { name: "Gallery", url: "/gallery" },
    { name: "Contact Us", url: "/contact" },
    { name: "My Enquiry", url: "/enquiry" }
];

const slugify = (value) =>
    String(value || "")
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");

const phoneURL = (value) =>
    `tel:${String(value).replace(/[^\d+]/g, "")}`;


/* =========================================
   SOCIAL MEDIA SVG ICONS
========================================= */

function SocialIcon({ type }) {

    return (

        <svg
            viewBox="0 0 24 24"
            width="19"
            height="19"
            fill="none"
            aria-hidden="true"
        >

            {type === "instagram" && (

                <g
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                >

                    <rect
                        x="3"
                        y="3"
                        width="18"
                        height="18"
                        rx="5"
                    />

                    <circle
                        cx="12"
                        cy="12"
                        r="4"
                    />

                    <circle
                        cx="17.5"
                        cy="6.8"
                        r="1"
                        fill="currentColor"
                        stroke="none"
                    />

                </g>

            )}

            {type === "facebook" && (

                <path
                    fill="currentColor"
                    d="M14 21v-8h2.8l.4-3H14V8.1c0-.9.3-1.5 1.6-1.5H17V4a19 19 0 0 0-2.3-.2c-2.4 0-4.1 1.5-4.1 4.3V10H8v3h2.6v8H14z"
                />

            )}

            {type === "linkedin" && (

                <g fill="currentColor">

                    <circle cx="5.5" cy="5.5" r="2" />

                    <rect
                        x="4"
                        y="9"
                        width="3"
                        height="11"
                    />

                    <path d="M10 9h3v1.5c.8-1.2 2-1.9 3.7-1.9 3.2 0 4.3 2 4.3 5V20h-3.2v-5.7c0-1.6-.4-2.7-2-2.7-1.8 0-2.6 1.3-2.6 3V20H10z" />

                </g>

            )}

            {type === "youtube" && (

                <g>

                    <rect
                        x="2"
                        y="5"
                        width="20"
                        height="14"
                        rx="4"
                        fill="currentColor"
                    />

                    <path
                        d="M10 9L16 12L10 15Z"
                        fill="#232323"
                    />

                </g>

            )}

        </svg>

    );

}


/* =========================================
   FOOTER LOGO
========================================= */

function FooterBrand() {

    const [failed, setFailed] =
        useState(false);

    return (

        <Link
            to="/"
            className="spf-brand-logo"
            aria-label="Sujal Play Industries home"
        >

            {!failed && brand.footerLogo ? (

                <img
                    src={brand.footerLogo}
                    alt={brand.name}
                    onError={() => setFailed(true)}
                    loading="lazy"
                />

            ) : (

                <div>

                    <strong>
                        <span>S</span>PI
                    </strong>

                    <small>
                        SUJAL PLAY INDUSTRIES
                    </small>

                    <small>
                        {brand.tagline}
                    </small>

                </div>

            )}

        </Link>

    );

}


/* =========================================
   MAIN FOOTER
========================================= */

export default function Footer() {

    const whatsappURL = getWhatsAppURL(
        "Hello Sujal Play Industries! I would like to discuss my requirements."
    );

    const socials = [
        {
            name: "Instagram",
            type: "instagram",
            url: company.social?.instagram
        },
        {
            name: "Facebook",
            type: "facebook",
            url: company.social?.facebook
        },
        {
            name: "LinkedIn",
            type: "linkedin",
            url: company.social?.linkedin
        },
        {
            name: "YouTube",
            type: "youtube",
            url: company.social?.youtube
        }
    ].filter((item) => item.url);

    const phones = [
        ...new Set([
            company.phone,
            company.alternatePhone
        ].filter(Boolean))
    ];

    const scrollToTop = () => {

        const reduced = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

        window.scrollTo({
            top: 0,
            behavior: reduced ? "instant" : "smooth"
        });

    };


    return (

        <footer className="spf-footer">

            <div className="spf-wrap">


                {/* TOP CALL TO ACTION */}




                {/* MAIN FOOTER COLUMNS */}

                <div className="spf-main">


                    {/* COMPANY INFORMATION */}

                    <div className="spf-company">

                        <FooterBrand />

                        <p>
                            Established in 2005, Sujal Play
                            Industries manufactures playground,
                            outdoor fitness and recreational
                            equipment with a focus on quality,
                            functionality and children's safety.
                        </p>


                        {socials.length > 0 && (

                            <div className="spf-socials">

                                {socials.map((social) => (

                                    <a
                                        key={social.name}
                                        href={social.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        title={social.name}
                                        aria-label={social.name}
                                    >

                                        <SocialIcon
                                            type={social.type}
                                        />

                                    </a>

                                ))}

                            </div>

                        )}

                    </div>


                    {/* QUICK LINKS */}

                    <div className="spf-column">

                        <h3>Quick Links</h3>

                        <div className="spf-link-list">

                            {quickLinks.map((item) => (

                                <Link
                                    key={item.url}
                                    to={item.url}
                                >
                                    {item.name}
                                </Link>

                            ))}

                            {brand.profileAvailable ? (

                                <a
                                    href={brand.companyProfile}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    Company Profile
                                    <ArrowUpRight size={13} />
                                </a>

                            ) : (

                                <Link to="/about">
                                    Company Profile
                                </Link>

                            )}

                            {brand.catalogueAvailable && brand.catalogue && (

                                <a
                                    href={brand.catalogue}
                                    download="Sujal-Play-Industries-Catalogue.pdf"
                                >
                                    Download Catalogue
                                    <ArrowUpRight size={13} />
                                </a>

                            )}

                        </div>

                    </div>


                    {/* PRODUCT COLLECTIONS */}

                    <div className="spf-column">

                        <h3>Our Products</h3>

                        <div className="spf-link-list">

                            {categories.map((category) => (

                                <Link
                                    key={
                                        category.id ||
                                        category.slug ||
                                        category.name
                                    }
                                    to={`/products/${category.slug ||
                                        slugify(category.name)
                                        }`}
                                >

                                    {category.name}

                                </Link>

                            ))}

                            <Link
                                to="/products"
                                className="spf-all-products"
                            >

                                View All Collections

                                <ArrowUpRight size={13} />

                            </Link>

                        </div>

                    </div>


                    {/* CONTACT INFORMATION */}

                    <div className="spf-column spf-contact">

                        <h3>Get in Touch</h3>

                        <div className="spf-contact-item">

                            <MapPin size={19} />

                            <div>

                                <strong>
                                    Factory & Office
                                </strong>

                                <p>
                                    {companyLocation.address ||
                                        company.address}
                                </p>

                            </div>

                        </div>

                        {phones.map((phone) => (

                            <div
                                className="spf-contact-item"
                                key={phone}
                            >

                                <Phone size={17} />

                                <a href={phoneURL(phone)}>
                                    {phone}
                                </a>

                            </div>

                        ))}

                        {company.email && (

                            <div className="spf-contact-item">

                                <Mail size={18} />

                                <a href={`mailto:${company.email}`}>
                                    {company.email}
                                </a>

                            </div>

                        )}

                        {whatsappURL && (

                            <div className="spf-contact-item">

                                <MessageCircle size={19} />

                                <a
                                    href={whatsappURL}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    Connect on WhatsApp
                                </a>

                            </div>

                        )}

                        <a
                            href={companyLocation.directionsURL}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="spf-directions"
                        >

                            <Navigation size={17} />

                            Get Directions

                            <ArrowUpRight size={15} />

                        </a>

                    </div>

                </div>


                {/* BRAND MOTTO */}
                {/* BRAND MOTTO */}

                <div className="spf-motto">

                    <div>

                        <span>
                            Khishiyon ka Khajana
                        </span>

                        <p>
                            Play.{" "}
                            <em>Learn.</em>{" "}
                            Grow.
                        </p>

                    </div>

                    <span className="spf-motto-small">
                        KHUSHIYON KA KHAZANA...
                    </span>

                </div>

                {/* COPYRIGHT */}

                <div className="spf-bottom">

                    <p>
                        © {new Date().getFullYear()}
                        {" "}Sujal Play Industries.
                        All rights reserved.
                    </p>

                    <div>

                        <span>
                            Made in India
                        </span>

                        <button
                            type="button"
                            onClick={scrollToTop}
                            aria-label="Back to top"
                            className="spf-back-top"
                        >

                            Back to Top

                            <ArrowUp size={17} />

                        </button>

                    </div>

                </div>

            </div>

        </footer>

    );

}
