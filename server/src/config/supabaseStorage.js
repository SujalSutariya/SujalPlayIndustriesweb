import { createClient } from "@supabase/supabase-js";

import "./env.js";


// ========================================
// STORAGE CLIENT
// ========================================

let storageClient = null;


// ========================================
// CREATE BACKEND STORAGE CLIENT
// ========================================

export function getSupabaseStorageClient() {

    if (storageClient) {

        return storageClient;

    }


    const url =
        process.env.SUPABASE_URL?.trim();


    const secretKey =
        process.env.SUPABASE_STORAGE_SECRET_KEY?.trim();


    if (!url) {

        throw new Error(
            "SUPABASE_URL is missing."
        );

    }


    if (

        !secretKey ||

        !secretKey.startsWith("sb_secret_")

    ) {

        throw new Error(
            "A valid Supabase storage secret key is required."
        );

    }


    const parsedURL = new URL(url);


    if (

        parsedURL.protocol !== "https:" ||

        parsedURL.username ||

        parsedURL.password ||

        parsedURL.search ||

        parsedURL.hash ||

        parsedURL.pathname !== "/"

    ) {

        throw new Error(
            "Invalid Supabase project URL."
        );

    }


    storageClient = createClient(

        parsedURL.origin,

        secretKey,

        {

            auth: {

                autoRefreshToken: false,

                persistSession: false,

                detectSessionInUrl: false

            }

        }

    );


    return storageClient;

}