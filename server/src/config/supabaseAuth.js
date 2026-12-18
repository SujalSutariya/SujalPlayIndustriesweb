import { createClient } from "@supabase/supabase-js";

import "./env.js";


// ========================================
// SUPABASE AUTH CONFIGURATION
// ========================================

function getSupabaseAuthConfig() {

    const url =
        process.env.SUPABASE_URL?.trim();

    const publishableKey =
        process.env.SUPABASE_PUBLISHABLE_KEY?.trim();


    if (!url) {

        throw new Error(
            "SUPABASE_URL is missing."
        );

    }


    if (!publishableKey) {

        throw new Error(
            "SUPABASE_PUBLISHABLE_KEY is missing."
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


    if (!publishableKey.startsWith(
        "sb_publishable_"
    )) {

        throw new Error(
            "A Supabase publishable API key is required."
        );

    }


    return {

        url: parsedURL.origin,

        publishableKey

    };

}


// ========================================
// CREATE SUPABASE AUTH CLIENT
// ========================================

export function createSupabaseAuthClient() {

    const config = getSupabaseAuthConfig();


    return createClient(

        config.url,

        config.publishableKey,

        {

            auth: {

                autoRefreshToken: false,

                persistSession: false,

                detectSessionInUrl: false

            }

        }

    );

}