
export const ENQUIRY_STORAGE_KEY =
    "spi-enquiry-items";

export const ENQUIRY_EVENT =
    "spi-enquiry-updated";


function normalizeQuantity(value) {

    const quantity = Number(value);

    if (!Number.isFinite(quantity)) {
        return 1;
    }

    return Math.min(
        999,
        Math.max(1, Math.floor(quantity))
    );
}


export function getEnquiryItems() {

    try {

        const saved = JSON.parse(
            localStorage.getItem(
                ENQUIRY_STORAGE_KEY
            ) || "[]"
        );

        if (!Array.isArray(saved)) {
            return [];
        }

        return saved
            .filter((item) =>
                item &&
                item.id &&
                typeof item.name === "string"
            )
            .map((item) => ({
                ...item,
                quantity: normalizeQuantity(
                    item.quantity
                )
            }));

    } catch {

        return [];

    }
}


export function saveEnquiryItems(items) {

    localStorage.setItem(
        ENQUIRY_STORAGE_KEY,
        JSON.stringify(items)
    );

    window.dispatchEvent(
        new Event(ENQUIRY_EVENT)
    );

    return items;
}


export function addEnquiryItem(
    product,
    quantity = 1
) {

    const items = getEnquiryItems();

    const requiredQuantity =
        normalizeQuantity(quantity);

    const existing = items.find(
        (item) => item.id === product.id
    );

    if (existing) {

        existing.quantity = Math.min(
            999,
            existing.quantity + requiredQuantity
        );

    } else {

        items.push({
            id: product.id,
            name: product.name,
            code: product.code || "",
            slug: product.slug,
            category: product.category,
            image: product.image || "",
            quantity: requiredQuantity
        });

    }

    return saveEnquiryItems(items);
}


export function updateEnquiryQuantity(
    id,
    quantity
) {

    const items = getEnquiryItems().map(
        (item) => item.id === id
            ? {
                ...item,
                quantity: normalizeQuantity(quantity)
            }
            : item
    );

    return saveEnquiryItems(items);
}


export function removeEnquiryItem(id) {

    const items = getEnquiryItems().filter(
        (item) => item.id !== id
    );

    return saveEnquiryItems(items);
}


export function clearEnquiryItems() {

    return saveEnquiryItems([]);
}


export function getEnquiryCount() {

    return getEnquiryItems().length;
}


export function getTotalQuantity(items) {

    return items.reduce(
        (total, item) =>
            total + normalizeQuantity(item.quantity),
        0
    );
}


export function subscribeToEnquiry(callback) {

    const handleChange = () => {
        callback(getEnquiryItems());
    };

    const handleStorage = (event) => {

        if (
            event.key === ENQUIRY_STORAGE_KEY ||
            event.key === null
        ) {
            handleChange();
        }
    };

    window.addEventListener(
        ENQUIRY_EVENT,
        handleChange
    );

    window.addEventListener(
        "storage",
        handleStorage
    );

    return () => {

        window.removeEventListener(
            ENQUIRY_EVENT,
            handleChange
        );

        window.removeEventListener(
            "storage",
            handleStorage
        );
    };
}


export function buildEnquiryMessage(
    items,
    customer
) {

    const productLines = items.map(
        (item, index) => [

            `${index + 1}. ${item.name}`,

            item.code
                ? `   Product Code: ${item.code}`
                : "",

            `   Quantity: ${item.quantity}`

        ].filter(Boolean).join("\n")
    );

    return [

        "Hello Sujal Play Industries!",

        "",

        "I would like to request a quotation for the following equipment:",

        "",

        productLines.join("\n\n"),

        "",

        `Total Products: ${items.length}`,

        `Total Units: ${getTotalQuantity(items)}`,

        "",

        "CUSTOMER DETAILS",

        `Name: ${customer.name}`,

        customer.organization
            ? `Organization: ${customer.organization}`
            : "",

        `Contact: ${customer.phone}`,

        customer.email
            ? `Email: ${customer.email}`
            : "",

        `Installation Location: ${customer.location}`,

        customer.projectType
            ? `Project Type: ${customer.projectType}`
            : "",

        customer.requirements
            ? `Additional Requirements: ${customer.requirements}`
            : "",

        "",

        "Please share the quotation and further details.",

        "Thank you."

    ].filter(Boolean).join("\n");
}
