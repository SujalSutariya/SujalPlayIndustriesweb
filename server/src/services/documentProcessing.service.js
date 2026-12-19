import { PDFDocument } from "pdf-lib";


import {

    STORAGE_LIMITS,

    isAllowedDocumentType

} from "../config/storage.config.js";


// ========================================
// DOCUMENT CONFIGURATION
// ========================================

const MAX_PDF_PAGES = 500;


// ========================================
// VALIDATE PDF DOCUMENT
// ========================================

export async function processDocument({

    buffer,

    mimeType

}) {

    // 1. Validate buffer.

    if (

        !Buffer.isBuffer(buffer) ||

        buffer.length === 0

    ) {

        throw new Error(
            "A valid document buffer is required."
        );

    }


    // 2. Validate file size.

    if (

        buffer.length >
        STORAGE_LIMITS.MAX_DOCUMENT_SIZE

    ) {

        throw new Error(
            "Document exceeds the 20 MB size limit."
        );

    }


    // 3. Validate MIME type.

    if (!isAllowedDocumentType(mimeType)) {

        throw new Error(
            "Only PDF documents are supported."
        );

    }


    // 4. Verify PDF signature.

    const signature = buffer

        .subarray(0, 5)

        .toString("ascii");


    if (signature !== "%PDF-") {

        throw new Error(
            "Invalid PDF file signature."
        );

    }


    // 5. Parse PDF structure.

    let document;

    let pageCount;


    try {

        document = await PDFDocument.load(

            buffer,

            {

                ignoreEncryption: false,

                throwOnInvalidObject: true,

                updateMetadata: false

            }

        );


        pageCount = document.getPageCount();

    } catch {

        throw new Error(
            "Invalid, encrypted or corrupted PDF document."
        );

    }


    // 6. Validate page count.

    if (

        pageCount < 1 ||

        pageCount > MAX_PDF_PAGES

    ) {

        throw new Error(
            "PDF must contain between 1 and 500 pages."
        );

    }


    // 7. Return original validated document.

    return {

        buffer,

        type: "DOCUMENT",

        mimeType: "application/pdf",

        extension: ".pdf",

        sizeBytes: buffer.length,

        pageCount,

        width: null,

        height: null

    };

}