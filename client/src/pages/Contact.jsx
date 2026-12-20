import {submitWebsite} from "../live/send";

import { useState } from "react";

import {
    Link,
    useSearchParams
} from "react-router-dom";

import {
    ArrowUpRight,
    ArrowRight,
    ChevronRight,
    Phone,
    Mail,
    MapPin,
    MessageCircle,
    Clock,
    Building2,
    Camera,
    Globe,
    Briefcase,
    Play,
    ClipboardList,
    Check,
    Copy,
    Send
} from "lucide-react";

import {
    motion,
    useReducedMotion
} from "framer-motion";

import PageTransition from "../components/common/PageTransition";

import CompanyLocation from "../components/common/CompanyLocation";

import {
    company,
    companyLocation,
    getWhatsAppURL
} from "../config/company";

import "./Contact.css";


/* =========================================
   PROJECT TYPES
========================================= */

const projectTypes = [
    "School / Educational Institution",
    "Public Park / Garden",
    "Residential Society",
    "Industrial / Corporate",
    "Government Project",
    "CSR Project",
    "Resort / Commercial Space",
    "Individual Requirement",
    "Other"
];

const enquiryTypes = [
    "General Enquiry",
    "Product Quotation",
    "New Project",
    "Customized Equipment",
    "Installation Support",
    "After-Sales Support",
    "Other"
];


/* =========================================
   TELEPHONE URL
========================================= */

function getPhoneURL(phone) {

    const clean = String(phone || "")
        .replace(/[^\d+]/g, "");

    return clean ? `tel:${clean}` : "";

}


/* =========================================
   SCROLL ANIMATION
========================================= */

function Reveal({
    children,
    className = "",
    delay = 0
}) {

    const reduced = useReducedMotion();

    return (

        <motion.div
            className={className}
            initial={
                reduced
                    ? false
                    : { opacity: 0, y: 24 }
            }
            whileInView={{
                opacity: 1,
                y: 0
            }}
            viewport={{
                once: true,
                amount: .12
            }}
            transition={{
                duration: reduced ? 0 : .65,
                delay: reduced ? 0 : delay
            }}
        >
            {children}
        </motion.div>

    );

}


/* =========================================
   CONTACT HERO
========================================= */

function ContactHero() {

    const reduced = useReducedMotion();

    const whatsappURL = getWhatsAppURL(
        "Hello Sujal Play Industries! I would like to discuss my requirements."
    );

    const contactOptions = [
        {
            title: "Call Us",
            description: company.phone,
            Icon: Phone,
            href: getPhoneURL(company.phone)
        },
        {
            title: "Email Us",
            description: company.email,
            Icon: Mail,
            href: company.email
                ? `mailto:${company.email}`
                : ""
        },
        {
            title: "WhatsApp",
            description: "Chat with our team",
            Icon: MessageCircle,
            href: whatsappURL,
            external: true
        }
    ].filter((item) => item.href);

    return (

        <section className="spc-hero">

            <div className="spc-wrap">

                <nav
                    className="spc-breadcrumb"
                    aria-label="Breadcrumb"
                >

                    <Link to="/">Home</Link>

                    <ChevronRight size={14} />

                    <span aria-current="page">
                        Contact Us
                    </span>

                </nav>

                <div className="spc-hero-grid">

                    <motion.div
                        initial={
                            reduced
                                ? false
                                : { opacity: 0, y: 25 }
                        }
                        animate={{
                            opacity: 1,
                            y: 0
                        }}
                        transition={{
                            duration: reduced ? 0 : .7
                        }}
                    >

                        <p className="spc-kicker">
                            GREAT SPACES BEGIN WITH A CONVERSATION
                        </p>

                        <h1>
                            Let's Build
                            <br />
                            <em>
                                Something
                                <br />
                                Together.
                            </em>
                        </h1>

                        <p className="spc-hero-description">
                            Have a project in mind?
                            Share your ideas, equipment
                            requirements and available space
                            with our team.
                        </p>

                    </motion.div>

                    <div
                        className="spc-hero-art"
                        aria-hidden="true"
                    >

                        <svg
                            viewBox="0 0 360 300"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.4"
                            strokeLinejoin="round"
                        >

                            <g opacity=".12">

                                {Array.from(
                                    { length: 16 },
                                    (_, i) => (
                                        <path
                                            key={`h-${i}`}
                                            d={`M0 ${i * 20}H360`}
                                        />
                                    )
                                )}

                                {Array.from(
                                    { length: 19 },
                                    (_, i) => (
                                        <path
                                            key={`v-${i}`}
                                            d={`M${i * 20} 0V300`}
                                        />
                                    )
                                )}

                            </g>

                            <rect
                                x="40"
                                y="35"
                                width="210"
                                height="140"
                                rx="14"
                            />

                            <path d="M65 175V210L105 175" />

                            <path d="M70 75H215M70 100H190M70 125H160" />

                            <path d="M250 110H290Q320 110 320 140V220Q320 245 290 245H255L220 270V245H180Q150 245 150 215V195" />

                            <circle cx="205" cy="190" r="5" />

                            <circle cx="235" cy="190" r="5" />

                            <circle cx="265" cy="190" r="5" />

                            <path
                                d="M20 285H340"
                                strokeDasharray="5 6"
                                opacity=".5"
                            />

                        </svg>

                        <span>
                            CONNECT / PLAN / CREATE
                        </span>

                    </div>

                </div>

                {contactOptions.length > 0 && (

                    <div className="spc-quick-contact">

                        {contactOptions.map(
                            ({
                                title,
                                description,
                                Icon,
                                href,
                                external
                            }) => (

                                <a
                                    key={title}
                                    href={href}
                                    target={
                                        external
                                            ? "_blank"
                                            : undefined
                                    }
                                    rel={
                                        external
                                            ? "noopener noreferrer"
                                            : undefined
                                    }
                                >

                                    <div className="spc-quick-icon">
                                        <Icon
                                            size={25}
                                            strokeWidth={1.6}
                                        />
                                    </div>

                                    <div>

                                        <strong>
                                            {title}
                                        </strong>

                                        <span>
                                            {description}
                                        </span>

                                    </div>

                                    <ArrowUpRight size={18} />

                                </a>

                            )
                        )}

                    </div>

                )}

            </div>

        </section>

    );

}


/* =========================================
   CONTACT INFORMATION
========================================= */

function ContactInformation() {

    const whatsappURL = getWhatsAppURL(
        "Hello Sujal Play Industries!"
    );

    const socials = [
    {
        name: "Instagram",
        Icon: Camera,
        href: company.social?.instagram
    },
    {
        name: "Facebook",
        Icon: Globe,
        href: company.social?.facebook
    },
    {
        name: "LinkedIn",
        Icon: Briefcase,
        href: company.social?.linkedin
    },
    {
        name: "YouTube",
        Icon: Play,
        href: company.social?.youtube
    }
].filter((item) => item.href);

    return (

        <Reveal className="spc-information">

            <p className="spc-kicker">
                GET IN TOUCH
            </p>

            <h2>
                Your space.
                <br />
                <em>Our expertise.</em>
            </h2>

            <p className="spc-information-intro">
                Whether you are planning a playground,
                outdoor fitness park or a customized
                recreational space, we would be happy
                to discuss your requirements.
            </p>

            <div className="spc-info-list">


                {/* ADDRESS */}

                <div className="spc-info-item">

                    <div className="spc-info-icon">
                        <MapPin size={23} />
                    </div>

                    <div>

                        <span>
                            FACTORY & OFFICE
                        </span>

                        <h3>
                            {company.name}
                        </h3>

                        <p>
                            {companyLocation.address ||
                                company.address}
                        </p>

                        <a
                            href={companyLocation.directionsURL}
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            Get Directions
                            <ArrowUpRight size={15} />
                        </a>

                    </div>

                </div>


                {/* PHONE */}

                {(company.phone ||
                    company.alternatePhone) && (

                    <div className="spc-info-item">

                        <div className="spc-info-icon">
                            <Phone size={23} />
                        </div>

                        <div>

                            <span>CONTACT NUMBER</span>

                            {[
                                company.phone,
                                company.alternatePhone
                            ]
                                .filter(Boolean)
                                .map((phone, index) => (

                                    <a
                                        key={index}
                                        className="spc-contact-value"
                                        href={getPhoneURL(phone)}
                                    >
                                        {phone}
                                    </a>

                                ))}

                        </div>

                    </div>

                )}


                {/* EMAIL */}

                {company.email && (

                    <div className="spc-info-item">

                        <div className="spc-info-icon">
                            <Mail size={23} />
                        </div>

                        <div>

                            <span>EMAIL ADDRESS</span>

                            <a
                                className="spc-contact-value"
                                href={`mailto:${company.email}`}
                            >
                                {company.email}
                            </a>

                        </div>

                    </div>

                )}


                {/* WHATSAPP */}

                {whatsappURL && (

                    <div className="spc-info-item">

                        <div className="spc-info-icon">
                            <MessageCircle size={23} />
                        </div>

                        <div>

                            <span>WHATSAPP</span>

                            <h3>Chat with our team</h3>

                            <p>
                                Discuss your requirements
                                directly on WhatsApp.
                            </p>

                            <a
                                href={whatsappURL}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                Start Conversation
                                <ArrowUpRight size={15} />
                            </a>

                        </div>

                    </div>

                )}


                {/* BUSINESS HOURS */}

                {company.businessHours && (

                    <div className="spc-info-item">

                        <div className="spc-info-icon">
                            <Clock size={23} />
                        </div>

                        <div>

                            <span>BUSINESS HOURS</span>

                            <p className="spc-business-hours">
                                {company.businessHours}
                            </p>

                        </div>

                    </div>

                )}

            </div>


            {/* SOCIAL MEDIA */}

            {socials.length > 0 && (

                <div className="spc-socials">

                    <p className="spc-kicker">
                        FOLLOW OUR JOURNEY
                    </p>

                    <div>

                        {socials.map(
                            ({ name, Icon, href }) => (

                                <a
                                    key={name}
                                    href={href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={name}
                                    title={name}
                                >
                                    <Icon size={21} />
                                </a>

                            )
                        )}

                    </div>

                </div>

            )}


            <div className="spc-company-note">

                <Building2
                    size={33}
                    strokeWidth={1.2}
                />

                <div>

                    <strong>
                        Sujal Play Industries
                    </strong>

                    <p>
                        Manufacturing since 2005
                    </p>

                </div>

            </div>

        </Reveal>

    );

}


/* =========================================
   CREATE INITIAL ENQUIRY DATA
========================================= */

function getInitialForm(searchParams) {

    const product =
        searchParams.get("product") || "";

    const code =
        searchParams.get("code") || "";

    const project =
        searchParams.get("project") || "";

    const requestedQuantity = Number(
        searchParams.get("quantity") || 1
    );

    const quantity =
        Number.isFinite(requestedQuantity)
            ? String(
                Math.min(
                    999,
                    Math.max(
                        1,
                        Math.floor(requestedQuantity)
                    )
                )
            )
            : "1";

    return {

        name: "",
        organization: "",
        phone: "",
        email: "",
        location: "",
        projectType: "",

        enquiryType: product
            ? "Product Quotation"
            : project
                ? "New Project"
                : "General Enquiry",

        product,
        code,
        quantity,
        project,
        requirements: ""

    };

}


/* =========================================
   CONTACT FORM
========================================= */

function ContactForm({ initialForm }) {

    const [form, setForm] =
        useState(initialForm);

    const [error, setError] =
        useState("");

    const [status, setStatus] =
        useState("");

    const [consent, setConsent] =
        useState(false);

    const hasReference =
        Boolean(form.product || form.project);

    const whatsappAvailable = Boolean(
        getWhatsAppURL("Hello")
    );


    const updateField = (event) => {

        const { name, value } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]: value
        }));

        setError("");
        setStatus("");

    };


    const removeReference = () => {

        setForm((previous) => ({

            ...previous,

            product: "",
            code: "",
            project: "",
            quantity: "1",
            enquiryType: "General Enquiry"

        }));

    };


    const validate = () => {

        const phone = form.phone
            .replace(/[\s()+-]/g, "");

        if (!form.name.trim()) {
            return "Please enter your full name.";
        }

        if (!/^\d{10,15}$/.test(phone)) {
            return "Please enter a valid contact number.";
        }

        if (!form.location.trim()) {
            return "Please enter the installation location.";
        }

        if (
            form.email &&
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/
                .test(form.email.trim())
        ) {
            return "Please enter a valid email address.";
        }

        if (
            !hasReference &&
            !form.requirements.trim()
        ) {
            return "Please describe your requirements.";
        }

        if (!consent) {
            return "Please confirm your permission to be contacted.";
        }

        return "";

    };


    const buildMessage = () => {

        const customerDetails = [

            `Name: ${form.name.trim()}`,

            form.organization
                ? `Organization: ${form.organization}`
                : "",

            `Contact Number: ${form.phone}`,

            form.email
                ? `Email: ${form.email}`
                : "",

            `Installation Location: ${form.location}`,

            form.projectType
                ? `Project Type: ${form.projectType}`
                : ""

        ].filter(Boolean).join("\n");


        const referenceDetails = [

            form.product
                ? `Product: ${form.product}`
                : "",

            form.code
                ? `Product Code: ${form.code}`
                : "",

            form.product
                ? `Quantity: ${form.quantity}`
                : "",

            form.project
                ? `Reference Project: ${form.project}`
                : ""

        ].filter(Boolean).join("\n");


        return [

            "Hello Sujal Play Industries!",

            `Enquiry Type: ${form.enquiryType}`,

            referenceDetails
                ? `PRODUCT / PROJECT DETAILS\n${referenceDetails}`
                : "",

            `CUSTOMER DETAILS\n${customerDetails}`,

            form.requirements.trim()
                ? `REQUIREMENTS\n${form.requirements.trim()}`
                : "",

            "Please contact me with further information.",

            "Thank you."

        ].filter(Boolean).join("\n\n");

    };


    const submitEnquiry = async (event) => {

        event.preventDefault();

        setError("");
        setStatus("");

        const validationError = validate();

        if (validationError) {

            setError(validationError);

            return;

        }

        const method=event.nativeEvent.submitter?.value||"website";
        if(method==="website"){
         setStatus("Submitting…")
         try{setStatus(await submitWebsite(form))}catch(e){setStatus("");setError(e.message)}
         return
        }

        const message = buildMessage();


        /* WHATSAPP ENQUIRY */

        if (method === "whatsapp") {

            const url = getWhatsAppURL(message);

            if (!url) {

                setError(
                    "WhatsApp is currently unavailable. Please use another contact option."
                );

                return;

            }

            setStatus(
                "Review and send your enquiry in WhatsApp."
            );

            window.location.assign(url);

            return;

        }


        /* EMAIL ENQUIRY */

        if (method === "email") {

            if (!company.email) {

                setError(
                    "Email contact is currently unavailable."
                );

                return;

            }

            const subject = encodeURIComponent(
                `${form.enquiryType} — ${form.name}`
            );

            const body =
                encodeURIComponent(message);

            setStatus(
                "Review and send the enquiry using your email application."
            );

            window.location.href =
                `mailto:${company.email}?subject=${subject}&body=${body}`;

            return;

        }


        /* COPY ENQUIRY */

        if (method === "copy") {

            try {

                await navigator.clipboard.writeText(
                    message
                );

                setStatus(
                    "Your enquiry details have been copied."
                );

            } catch {

                setError(
                    "Unable to copy the enquiry. Please use another contact option."
                );

            }

        }

    };


    return (

        <Reveal
            className="spc-form-panel"
            delay={.1}
        >

            <div className="spc-form-heading">

                <p className="spc-kicker">
                    REQUEST AN ENQUIRY
                </p>

                <h2>
                    Tell us about
                    <br />
                    your <em>project.</em>
                </h2>

                <p>
                    Complete the details below and
                    connect with our team.
                </p>

            </div>


            {/* AUTOMATIC PRODUCT / PROJECT REFERENCE */}

            {hasReference && (

                <div className="spc-reference">

                    <ClipboardList
                        size={25}
                        strokeWidth={1.5}
                    />

                    <div>

                        <span>
                            {form.product
                                ? "SELECTED PRODUCT"
                                : "REFERENCE PROJECT"}
                        </span>

                        <strong>
                            {form.product || form.project}
                        </strong>

                        {form.code && (

                            <p>
                                Product Code: {form.code}
                            </p>

                        )}

                        {form.product && (

                            <label className="spc-reference-quantity">

                                Quantity

                                <input
                                    type="number"
                                    name="quantity"
                                    min="1"
                                    max="999"
                                    step="1"
                                    value={form.quantity}
                                    onChange={updateField}
                                    required
                                    form="spi-contact-form"
                                />

                            </label>

                        )}

                        <button
                            type="button"
                            onClick={removeReference}
                        >
                            Remove reference
                        </button>

                    </div>

                </div>

            )}


            {/* CONTACT FORM */}

            <form
                id="spi-contact-form"
                className="spc-form"
                onSubmit={submitEnquiry}
            >

                <div className="spc-form-grid">

                    <div className="spc-field">

                        <label htmlFor="spc-name">
                            Full Name *
                        </label>

                        <input
                            id="spc-name"
                            name="name"
                            value={form.name}
                            onChange={updateField}
                            placeholder="Your full name"
                            autoComplete="name"
                            maxLength={100}
                            required
                        />

                    </div>


                    <div className="spc-field">

                        <label htmlFor="spc-organization">
                            Company / Organization
                        </label>

                        <input
                            id="spc-organization"
                            name="organization"
                            value={form.organization}
                            onChange={updateField}
                            placeholder="Organization name"
                            autoComplete="organization"
                            maxLength={150}
                        />

                    </div>


                    <div className="spc-field">

                        <label htmlFor="spc-phone">
                            Contact Number *
                        </label>

                        <input
                            id="spc-phone"
                            type="tel"
                            name="phone"
                            value={form.phone}
                            onChange={updateField}
                            placeholder="Mobile number"
                            autoComplete="tel"
                            maxLength={20}
                            required
                        />

                    </div>


                    <div className="spc-field">

                        <label htmlFor="spc-email">
                            Email Address
                        </label>

                        <input
                            id="spc-email"
                            type="email"
                            name="email"
                            value={form.email}
                            onChange={updateField}
                            placeholder="Your email"
                            autoComplete="email"
                            maxLength={150}
                        />

                    </div>


                    <div className="spc-field">

                        <label htmlFor="spc-location">
                            Installation Location *
                        </label>

                        <input
                            id="spc-location"
                            name="location"
                            value={form.location}
                            onChange={updateField}
                            placeholder="City, State"
                            maxLength={150}
                            required
                        />

                    </div>


                    <div className="spc-field">

                        <label htmlFor="spc-project-type">
                            Project Type
                        </label>

                        <select
                            id="spc-project-type"
                            name="projectType"
                            value={form.projectType}
                            onChange={updateField}
                        >

                            <option value="">
                                Select project type
                            </option>

                            {projectTypes.map((type) => (

                                <option
                                    key={type}
                                    value={type}
                                >
                                    {type}
                                </option>

                            ))}

                        </select>

                    </div>

                </div>


                <div className="spc-field">

                    <label htmlFor="spc-enquiry-type">
                        Enquiry Type
                    </label>

                    <select
                        id="spc-enquiry-type"
                        name="enquiryType"
                        value={form.enquiryType}
                        onChange={updateField}
                    >

                        {enquiryTypes.map((type) => (

                            <option
                                key={type}
                                value={type}
                            >
                                {type}
                            </option>

                        ))}

                    </select>

                </div>


                <div className="spc-field">

                    <label htmlFor="spc-requirements">
                        Your Requirements
                        {!hasReference && " *"}
                    </label>

                    <textarea
                        id="spc-requirements"
                        name="requirements"
                        value={form.requirements}
                        onChange={updateField}
                        placeholder="Tell us about your project, available space, required equipment or any special requirements..."
                        rows={5}
                        maxLength={1500}
                        required={!hasReference}
                    />

                    <span className="spc-character-count">
                        {form.requirements.length} / 1500
                    </span>

                </div>


                {/* CONTACT PERMISSION */}

                <label className="spc-consent">

                    <input
                        type="checkbox"
                        checked={consent}
                        onChange={(event) =>
                            setConsent(event.target.checked)
                        }
                        required
                    />

                    <span>
                        I agree to share these details with
                        Sujal Play Industries and be contacted
                        regarding my enquiry.
                    </span>

                </label>


                {error && (

                    <div
                        className="spc-error"
                        role="alert"
                    >
                        {error}
                    </div>

                )}

                {status && (

                    <div
                        className="spc-success"
                        role="status"
                    >
                        <Check size={18} />
                        {status}
                    </div>

                )}


                {/* SUBMISSION OPTIONS */}

                <div className="spc-form-actions">
 <button type="submit" className="spc-primary-button" value="website">Submit enquiry <Send size={19}/></button>

                    {whatsappAvailable && (

                        <button
                            type="submit"
                            value="whatsapp"
                            className="spc-primary-button"
                        >

                            Send Enquiry via WhatsApp

                            <Send size={19} />

                        </button>

                    )}

                    {company.email && (

                        <button
                            type="submit"
                            value="email"
                            className="spc-secondary-button"
                        >

                            Send Enquiry via Email

                            <Mail size={19} />

                        </button>

                    )}

                    <button
                        type="submit"
                        value="copy"
                        className="spc-copy-button"
                    >

                        Copy Enquiry Details

                        <Copy size={17} />

                    </button>

                </div>

                <p className="spc-form-note">

                    Submit directly for a reference number, or use WhatsApp or email separately.

                </p>

            </form>

        </Reveal>

    );

}


/* =========================================
   MULTIPLE PRODUCT ENQUIRY SECTION
========================================= */

function ProductEnquiryBanner() {

    return (

        <section className="spc-multiple-enquiry">

            <div className="spc-wrap">

                <Reveal className="spc-enquiry-banner">

                    <div className="spc-enquiry-icon">

                        <ClipboardList
                            size={55}
                            strokeWidth={1}
                        />

                    </div>

                    <div>

                        <p className="spc-kicker">
                            PLANNING A COMPLETE PLAY SPACE?
                        </p>

                        <h2>
                            Enquiring about
                            multiple products?
                        </h2>

                        <p>
                            Add equipment to your enquiry list
                            and request a combined quotation
                            for your entire project.
                        </p>

                    </div>

                    <Link
                        to="/enquiry"
                        className="spc-white-button"
                    >

                        View My Enquiry

                        <ArrowUpRight size={20} />

                    </Link>

                </Reveal>

            </div>

        </section>

    );

}


/* =========================================
   MAIN CONTACT PAGE
========================================= */

export default function Contact() {

    const [searchParams] =
        useSearchParams();

    return (

        <>
            <PageTransition />

            <main className="spc-page">

                <ContactHero />

                <section
                    id="contact-form"
                    className="spc-contact-section"
                >

                    <div className="spc-wrap spc-main-grid">

                        <ContactInformation />

                        <ContactForm
                            key={searchParams.toString()}
                            initialForm={
                                getInitialForm(searchParams)
                            }
                        />

                    </div>

                </section>

                <ProductEnquiryBanner />

                <CompanyLocation
                    showContactButton={false}
                />

                <section className="spc-bottom">

                    <div className="spc-wrap">

                        <p>
                            Designed for Better Living.
                        </p>

                        <Link to="/products">

                            Explore our collections

                            <ArrowRight size={18} />

                        </Link>

                    </div>

                </section>

            </main>

        </>

    );

}
