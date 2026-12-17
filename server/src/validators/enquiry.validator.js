
import { z } from "zod";


// ==========================================
// ENQUIRY TYPES
// ==========================================

export const enquiryTypeSchema = z.enum([
    "general",
    "single-product",
    "multi-product",
    "new-project",
    "customized-equipment",
    "installation-support",
    "after-sales-support",
    "other"
]);


// ==========================================
// OPTIONAL TEXT HELPER
// ==========================================

function optionalText(maxLength) {

    return z.string()
        .trim()
        .max(maxLength)
        .optional()
        .transform(value => value || null);

}


// ==========================================
// PHONE NUMBER VALIDATION
// ==========================================

const phoneSchema = z.string()

    .trim()

    .min(1, "Contact number is required.")

    .max(40)

    .regex(
        /^\+?[\d\s()-]+$/,
        "Enter a valid contact number."
    )

    .transform(value =>

        value.replace(/[\s()-]/g, "")

    )

    .refine(value =>

        /^\+?\d{10,15}$/.test(value),

        "Enter a valid contact number."

    );


// ==========================================
// OPTIONAL EMAIL VALIDATION
// ==========================================

const emailSchema = z.union([

    z.string()
        .trim()
        .max(254)
        .email("Enter a valid email address."),

    z.literal("")

])

    .optional()

    .transform(value =>

        value ? value.toLowerCase() : null

    );


// ==========================================
// INDIVIDUAL ENQUIRY PRODUCT
// ==========================================

export const enquiryItemSchema = z.object({

    productId: z.string()
        .uuid("Invalid product identification."),

    quantity: z.number()

        .int("Quantity must be a whole number.")

        .min(1, "Minimum quantity is 1.")

        .max(999, "Maximum quantity is 999.")

}).strict();


// ==========================================
// CUSTOMER ENQUIRY SUBMISSION
// ==========================================

export const createEnquirySchema = z.object({

    enquiryType: enquiryTypeSchema,

    customerName: z.string()

        .trim()

        .min(2, "Enter your full name.")

        .max(150),

    organization: optionalText(200),

    phone: phoneSchema,

    email: emailSchema,

    city: z.string()

        .trim()

        .min(2, "City is required.")

        .max(150),

    state: optionalText(150),

    country: z.string()

        .trim()

        .min(2)

        .max(100)

        .default("India"),

    projectType: optionalText(150),

    designation: optionalText(150),

    installationLocation: optionalText(500),

    postalCode: optionalText(20),

    preferredContactMethod: z.enum([
        "PHONE",
        "WHATSAPP",
        "EMAIL"
    ]).optional(),

    language: z.enum([
        "en",
        "hi",
        "gu"
    ]).default("en"),

    requirements: optionalText(2000),

    items: z.array(enquiryItemSchema)

        .max(50, "Maximum 50 products per enquiry.")

        .default([]),

    consent: z.literal(true, {

        error:
            "Consent is required to submit an enquiry."

    }),

    submissionId: z.string()
        .uuid("Invalid submission identification."),

    website: z.string()
        .max(300)
        .default("")

}).strict()

    .superRefine((data, context) => {

        // General enquiry validation.

        if (
            data.enquiryType !== "single-product" &&
            data.enquiryType !== "multi-product"
        ) {

            if (!data.requirements) {

                context.addIssue({

                    code: "custom",

                    path: ["requirements"],

                    message:
                        "Please describe your requirements."

                });

            }

            if (data.items.length > 0) {

                context.addIssue({

                    code: "custom",

                    path: ["items"],

                    message:
                        "Select a product enquiry type to include product items."

                });

            }

        }


        // Single product enquiry validation.

        if (

            data.enquiryType === "single-product" &&

            data.items.length !== 1

        ) {

            context.addIssue({

                code: "custom",

                path: ["items"],

                message:
                    "Select exactly one product."

            });

        }


        // Multiple product enquiry validation.

        if (

            data.enquiryType === "multi-product" &&

            data.items.length < 2

        ) {

            context.addIssue({

                code: "custom",

                path: ["items"],

                message:
                    "Select at least two products."

            });

        }


        // Duplicate product protection.

        const productIds = new Set();


        data.items.forEach((item, index) => {

            const normalizedId =
                item.productId.toLowerCase();

            if (productIds.has(normalizedId)) {

                context.addIssue({

                    code: "custom",

                    path: ["items", index, "productId"],

                    message:
                        "The same product cannot be added twice."

                });

            }

            productIds.add(normalizedId);

        });

    });
