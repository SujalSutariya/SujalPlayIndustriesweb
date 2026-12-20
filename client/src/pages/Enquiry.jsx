import {submitWebsite} from "../live/send";

import { useEffect, useState } from "react";

import { Link } from "react-router-dom";

import {
    ArrowUpRight,
    ArrowRight,
    ArrowLeft,
    ChevronRight,
    ClipboardList,
    Package,
    Plus,
    Minus,
    Trash2,
    MessageCircle,
    ShieldCheck
} from "lucide-react";

import PageTransition from "../components/common/PageTransition";

import { productCategories } from "../data/productCategories";

import {
    getEnquiryItems,
    updateEnquiryQuantity,
    removeEnquiryItem,
    clearEnquiryItems,
    subscribeToEnquiry,
    getTotalQuantity,
    buildEnquiryMessage
} from "../utils/enquiry";

import { getWhatsAppURL } from "../config/company";

import "./Enquiry.css";


const initialCustomer = {
    name: "",
    organization: "",
    phone: "",
    email: "",
    location: "",
    projectType: "",
    requirements: ""
};


const projectTypes = [
    "School / Educational Institution",
    "Public Park / Garden",
    "Residential Society",
    "Industrial / Corporate",
    "CSR Project",
    "Government Project",
    "Resort / Commercial Space",
    "Other"
];


/* =========================================
   ENQUIRY PRODUCT
========================================= */

function EnquiryItem({
    item,
    onQuantityChange,
    onRemove
}) {

    const categoryName =
        productCategories.find(
            (category) =>
                category.slug === item.category
        )?.name || "Product Collection";

    const productURL =
        `/products/${item.category}/${item.slug}`;

    return (

        <article className="spe-item">

            <Link
                className="spe-item-image"
                to={productURL}
                aria-label={`View ${item.name}`}
            >

                {item.image ? (
                    <img
                        src={item.image}
                        alt={item.name}
                        loading="lazy"
                    />
                ) : (
                    <Package
                        size={42}
                        strokeWidth={1.2}
                    />
                )}

            </Link>

            <div className="spe-item-info">

                <p className="spe-item-category">
                    {categoryName}
                </p>

                <Link to={productURL}>
                    <h3>{item.name}</h3>
                </Link>

                {item.code && (
                    <p className="spe-item-code">
                        Product Code: {item.code}
                    </p>
                )}

                <div className="spe-item-controls">

                    <div className="spe-quantity">

                        <button
                            type="button"
                            aria-label={`Decrease quantity of ${item.name}`}
                            disabled={item.quantity <= 1}
                            onClick={() =>
                                onQuantityChange(
                                    item.id,
                                    item.quantity - 1
                                )
                            }
                        >
                            <Minus size={17} />
                        </button>

                        <span>
                            {item.quantity}
                        </span>

                        <button
                            type="button"
                            aria-label={`Increase quantity of ${item.name}`}
                            disabled={item.quantity >= 999}
                            onClick={() =>
                                onQuantityChange(
                                    item.id,
                                    item.quantity + 1
                                )
                            }
                        >
                            <Plus size={17} />
                        </button>

                    </div>

                    <button
                        type="button"
                        className="spe-remove"
                        onClick={() => onRemove(item.id)}
                    >
                        <Trash2 size={16} />
                        Remove
                    </button>

                </div>

            </div>

        </article>
    );
}


/* =========================================
   EMPTY ENQUIRY STATE
========================================= */

function EmptyEnquiry() {

    return (

        <section className="spe-empty">

            <div className="spe-empty-icon">
                <ClipboardList
                    size={65}
                    strokeWidth={1.1}
                />
            </div>

            <p className="spe-kicker">
                BUILD YOUR NEXT PLAY SPACE
            </p>

            <h2>
                Your enquiry is empty<em>.</em>
            </h2>

            <p>
                Explore our equipment collections
                and add the products you are
                interested in.
            </p>

            <Link
                to="/products"
                className="spe-primary-button"
            >
                Explore Products
                <ArrowUpRight size={20} />
            </Link>

        </section>
    );
}


/* =========================================
   MAIN ENQUIRY PAGE
========================================= */

export default function Enquiry() {

    const [items, setItems] =
        useState(getEnquiryItems);

    const [customer, setCustomer] =
        useState(initialCustomer);

    const [error, setError] =
        useState("");

    const [message, setMessage] =
        useState("");

    const [confirmClear, setConfirmClear] =
        useState(false);


    useEffect(() => {

        return subscribeToEnquiry(setItems);

    }, []);


    const totalUnits =
        getTotalQuantity(items);


    const updateCustomer = (event) => {

        const { name, value } = event.target;

        setCustomer((previous) => ({
            ...previous,
            [name]: value
        }));

        setError("");
        setMessage("");
    };


    const changeQuantity = (id, quantity) => {

        try {

            setItems(
                updateEnquiryQuantity(id, quantity)
            );

            setError("");

        } catch {

            setError(
                "Unable to update your enquiry."
            );
        }
    };


    const removeItem = (id) => {

        try {

            setItems(removeEnquiryItem(id));

            setError("");

        } catch {

            setError(
                "Unable to remove this product."
            );
        }
    };


    const clearItems = () => {

        try {

            setItems(clearEnquiryItems());

            setConfirmClear(false);
            setError("");

        } catch {

            setError(
                "Unable to clear your enquiry."
            );
        }
    };


    const handleSubmit = async (event) => {

        event.preventDefault();

        setError("");
        setMessage("");

        if (!items.length) {

            setError(
                "Please add at least one product."
            );

            return;
        }

        const cleanPhone =
            customer.phone.replace(/[\s()+-]/g, "");

        if (!/^\d{10,15}$/.test(cleanPhone)) {

            setError(
                "Please enter a valid contact number."
            );

            return;
        }

        if (
            !customer.name.trim() ||
            !customer.location.trim()
        ) {

            setError(
                "Please enter your name and installation location."
            );

            return;
        }

        if(event.nativeEvent.submitter?.value!=="whatsapp"){
          if(!event.currentTarget.elements.permission.checked){setError("Please agree to be contacted about this quotation.");return}
          setMessage("Submitting…")
          try{setMessage(await submitWebsite(customer,items))}catch(e){setMessage("");setError(e.message)}
          return
        }
        const enquiryMessage =
            buildEnquiryMessage(items, customer);

        const whatsappURL =
            getWhatsAppURL(enquiryMessage);

        if (!whatsappURL) {

            setError(
                "WhatsApp contact is not configured. Please contact our team directly."
            );

            return;
        }

        window.location.assign(whatsappURL);

    };


    const copyEnquiry = async () => {

        try {

            await navigator.clipboard.writeText(
                buildEnquiryMessage(
                    items,
                    customer
                )
            );

            setMessage(
                "Enquiry details copied successfully."
            );

            setError("");

        } catch {

            setError(
                "Unable to copy the enquiry details."
            );
        }
    };


    return (
        <>
            <PageTransition />

            <main className="spe-page">

                {/* PAGE BANNER */}

                <section className="spe-hero">

                    <div className="spe-wrap">

                        <nav
                            className="spe-breadcrumb"
                            aria-label="Breadcrumb"
                        >
                            <Link to="/">Home</Link>

                            <ChevronRight size={14} />

                            <Link to="/products">
                                Products
                            </Link>

                            <ChevronRight size={14} />

                            <span aria-current="page">
                                My Enquiry
                            </span>
                        </nav>

                        <div className="spe-hero-grid">

                            <div>

                                <p className="spe-kicker">
                                    LET'S BUILD YOUR SPACE
                                </p>

                                <h1>
                                    Your Enquiry<em>.</em>
                                </h1>

                                <p className="spe-hero-description">
                                    Select your equipment and
                                    tell us your requirements.
                                    Our team will assist you
                                    with a customized quotation.
                                </p>

                            </div>

                            <div
                                className="spe-hero-art"
                                aria-hidden="true"
                            >
                                <ClipboardList
                                    strokeWidth={0.65}
                                />
                                <span>
                                    SPI / PROJECT ENQUIRY
                                </span>
                            </div>

                        </div>

                    </div>

                </section>


                {!items.length ? (

                    <div className="spe-wrap">
                        <EmptyEnquiry />
                    </div>

                ) : (

                    <section className="spe-content">

                        <div className="spe-wrap spe-grid">


                            {/* LEFT: SELECTED PRODUCTS */}

                            <div className="spe-selection">

                                <div className="spe-section-heading">

                                    <div>

                                        <p className="spe-kicker">
                                            YOUR SELECTION
                                        </p>

                                        <h2>
                                            Selected Equipment<em>.</em>
                                        </h2>

                                    </div>

                                    <span>
                                        {items.length} products
                                    </span>

                                </div>

                                <div className="spe-items">

                                    {items.map((item) => (

                                        <EnquiryItem
                                            key={item.id}
                                            item={item}
                                            onQuantityChange={
                                                changeQuantity
                                            }
                                            onRemove={removeItem}
                                        />

                                    ))}

                                </div>

                                <div className="spe-list-actions">

                                    <Link to="/products">
                                        <ArrowLeft size={17} />
                                        Continue exploring
                                    </Link>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            setConfirmClear(true)
                                        }
                                    >
                                        <Trash2 size={16} />
                                        Clear all
                                    </button>

                                </div>

                                {confirmClear && (

                                    <div className="spe-confirm">

                                        <p>
                                            Remove all selected
                                            equipment?
                                        </p>

                                        <div>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setConfirmClear(false)
                                                }
                                            >
                                                Cancel
                                            </button>

                                            <button
                                                type="button"
                                                onClick={clearItems}
                                            >
                                                Clear enquiry
                                            </button>

                                        </div>

                                    </div>

                                )}

                                <div className="spe-notice">

                                    <ShieldCheck
                                        size={27}
                                        strokeWidth={1.5}
                                    />

                                    <div>
                                        <strong>
                                            No payment required
                                        </strong>

                                        <p>
                                            This is a quotation
                                            request, not an order.
                                            Our team will discuss
                                            pricing, specifications
                                            and installation
                                            requirements with you.
                                        </p>
                                    </div>

                                </div>

                            </div>


                            {/* RIGHT: CUSTOMER DETAILS */}

                            <aside className="spe-summary">

                                <div className="spe-summary-heading">

                                    <p className="spe-kicker">
                                        REQUEST A QUOTATION
                                    </p>

                                    <h2>Enquiry Summary<em>.</em></h2>

                                </div>

                                <div className="spe-summary-counts">

                                    <div>
                                        <span>
                                            Selected products
                                        </span>
                                        <strong>
                                            {items.length}
                                        </strong>
                                    </div>

                                    <div>
                                        <span>
                                            Total equipment units
                                        </span>
                                        <strong>
                                            {totalUnits}
                                        </strong>
                                    </div>

                                </div>


                                <form
                                    className="spe-form"
                                    onSubmit={handleSubmit}
                                >

                                    <h3>Your Details</h3>

                                    <div className="spe-field">

                                        <label htmlFor="spe-name">
                                            Full Name *
                                        </label>

                                        <input
                                            id="spe-name"
                                            name="name"
                                            value={customer.name}
                                            onChange={updateCustomer}
                                            placeholder="Enter your name"
                                            autoComplete="name"
                                            required
                                            maxLength={100}
                                        />

                                    </div>

                                    <div className="spe-field">

                                        <label htmlFor="spe-organization">
                                            Company / Organization
                                        </label>

                                        <input
                                            id="spe-organization"
                                            name="organization"
                                            value={customer.organization}
                                            onChange={updateCustomer}
                                            placeholder="Organization name"
                                            autoComplete="organization"
                                            maxLength={150}
                                        />

                                    </div>

                                    <div className="spe-field">

                                        <label htmlFor="spe-phone">
                                            Contact Number *
                                        </label>

                                        <input
                                            id="spe-phone"
                                            type="tel"
                                            name="phone"
                                            value={customer.phone}
                                            onChange={updateCustomer}
                                            placeholder="Mobile number"
                                            autoComplete="tel"
                                            required
                                            maxLength={20}
                                        />

                                    </div>

                                    <div className="spe-field">

                                        <label htmlFor="spe-email">
                                            Email Address
                                        </label>

                                        <input
                                            id="spe-email"
                                            type="email"
                                            name="email"
                                            value={customer.email}
                                            onChange={updateCustomer}
                                            placeholder="Your email address"
                                            autoComplete="email"
                                            maxLength={150}
                                        />

                                    </div>

                                    <div className="spe-field">

                                        <label htmlFor="spe-location">
                                            Installation Location *
                                        </label>

                                        <input
                                            id="spe-location"
                                            name="location"
                                            value={customer.location}
                                            onChange={updateCustomer}
                                            placeholder="City, State"
                                            required
                                            maxLength={150}
                                        />

                                    </div>

                                    <div className="spe-field">

                                        <label htmlFor="spe-project">
                                            Project Type
                                        </label>

                                        <select
                                            id="spe-project"
                                            name="projectType"
                                            value={customer.projectType}
                                            onChange={updateCustomer}
                                        >

                                            <option value="">
                                                Select project type
                                            </option>

                                            {projectTypes.map(
                                                (type) => (
                                                    <option
                                                        key={type}
                                                        value={type}
                                                    >
                                                        {type}
                                                    </option>
                                                )
                                            )}

                                        </select>

                                    </div>

                                    <div className="spe-field">

                                        <label htmlFor="spe-requirements">
                                            Additional Requirements
                                        </label>

                                        <textarea
                                            id="spe-requirements"
                                            name="requirements"
                                            value={customer.requirements}
                                            onChange={updateCustomer}
                                            placeholder="Available space, project details or any special requirements..."
                                            rows={4}
                                            maxLength={1000}
                                        />

                                    </div>

                                    {error && (
                                        <p
                                            className="spe-error"
                                            role="alert"
                                        >
                                            {error}
                                        </p>
                                    )}

                                    {message && (
                                        <p
                                            className="spe-success"
                                            role="status"
                                        >
                                            {message}
                                        </p>
                                    )}

                                    <label style={{display:"flex",alignItems:"center",gap:10}}><input style={{width:18}} name="permission" type="checkbox"/>I agree to be contacted about this quotation.</label>
 <button type="submit" value="website" className="spe-primary-button">Submit quotation request</button>
 <button value="whatsapp" 
                                        type="submit"
                                        className="spe-primary-button"
                                    >
                                        Request Quotation via WhatsApp
                                        <ArrowUpRight size={20} />
                                    </button>

                                    <button
                                        type="button"
                                        className="spe-secondary-button"
                                        onClick={copyEnquiry}
                                    >
                                        Copy Enquiry Details
                                        <ClipboardList size={18} />
                                    </button>

                                    <div className="spe-whatsapp-note">

                                        <MessageCircle size={18} />

                                        <p>
                                            WhatsApp will open
                                            with your selected
                                            products and project
                                            information. Review
                                            the message before
                                            sending it.
                                        </p>

                                    </div>

                                </form>

                            </aside>

                        </div>

                    </section>

                )}


                {/* CLOSING SECTION */}

                <section className="spe-closing">

                    <div className="spe-wrap">

                        <div className="spe-closing-inner">

                            <div>

                                <p className="spe-kicker">
                                    NEED ASSISTANCE?
                                </p>

                                <h2>
                                    Let's discuss your project.
                                </h2>

                                <p>
                                    Our team can help you
                                    select suitable equipment
                                    for your requirements.
                                </p>

                            </div>

                            <Link to="/contact">
                                Contact Our Team
                                <ArrowRight size={19} />
                            </Link>

                        </div>

                    </div>

                </section>

            </main>
        </>
    );
}
