
-- ==========================================
-- SUJAL PLAY INDUSTRIES
-- INITIAL DATABASE SECURITY & CONSTRAINTS
-- ==========================================


-- ==========================================
-- 1. PRODUCT CONSTRAINTS
-- ==========================================

ALTER TABLE public.products
ADD CONSTRAINT products_code_not_empty
CHECK (length(btrim("code")) > 0);

ALTER TABLE public.products
ADD CONSTRAINT products_name_not_empty
CHECK (length(btrim("name")) > 0);


-- Case-insensitive product code uniqueness.

CREATE UNIQUE INDEX products_normalized_code_unique
ON public.products (upper(btrim("code")));


-- ==========================================
-- 2. CATEGORY CONSTRAINTS
-- ==========================================

ALTER TABLE public.categories
ADD CONSTRAINT categories_name_not_empty
CHECK (length(btrim("name")) > 0);

ALTER TABLE public.subcategories
ADD CONSTRAINT subcategories_name_not_empty
CHECK (length(btrim("name")) > 0);


-- ==========================================
-- 3. MEDIA CONSTRAINTS
-- ==========================================

ALTER TABLE public.media
ADD CONSTRAINT media_size_positive
CHECK ("sizeBytes" > 0);

ALTER TABLE public.media
ADD CONSTRAINT media_width_positive
CHECK ("width" IS NULL OR "width" > 0);

ALTER TABLE public.media
ADD CONSTRAINT media_height_positive
CHECK ("height" IS NULL OR "height" > 0);

ALTER TABLE public.media
ADD CONSTRAINT media_storage_path_not_empty
CHECK (length(btrim("storagePath")) > 0);

ALTER TABLE public.media
ADD CONSTRAINT media_bucket_not_empty
CHECK (length(btrim("bucket")) > 0);


-- ==========================================
-- 4. PROJECT CONSTRAINTS
-- ==========================================

ALTER TABLE public.projects
ADD CONSTRAINT projects_name_not_empty
CHECK (length(btrim("name")) > 0);

ALTER TABLE public.project_products
ADD CONSTRAINT project_products_quantity_positive
CHECK ("quantity" IS NULL OR "quantity" > 0);


-- ==========================================
-- 5. INDIA MAP CONSTRAINTS
-- ==========================================

ALTER TABLE public.installation_locations
ADD CONSTRAINT locations_latitude_valid
CHECK (
    "latitude" IS NULL
    OR "latitude" BETWEEN -90 AND 90
);

ALTER TABLE public.installation_locations
ADD CONSTRAINT locations_longitude_valid
CHECK (
    "longitude" IS NULL
    OR "longitude" BETWEEN -180 AND 180
);

ALTER TABLE public.installation_locations
ADD CONSTRAINT locations_map_x_valid
CHECK (
    "mapX" IS NULL
    OR "mapX" BETWEEN 0 AND 100
);

ALTER TABLE public.installation_locations
ADD CONSTRAINT locations_map_y_valid
CHECK (
    "mapY" IS NULL
    OR "mapY" BETWEEN 0 AND 100
);

ALTER TABLE public.installation_locations
ADD CONSTRAINT locations_geographic_pair_valid
CHECK (
    ("latitude" IS NULL AND "longitude" IS NULL)
    OR
    ("latitude" IS NOT NULL AND "longitude" IS NOT NULL)
);

ALTER TABLE public.installation_locations
ADD CONSTRAINT locations_map_pair_valid
CHECK (
    ("mapX" IS NULL AND "mapY" IS NULL)
    OR
    ("mapX" IS NOT NULL AND "mapY" IS NOT NULL)
);


-- Only one active, published headquarters marker.

CREATE UNIQUE INDEX locations_single_headquarters
ON public.installation_locations ("type")
WHERE
    "type" = 'HEADQUARTERS'
    AND "status" = 'PUBLISHED'
    AND "deletedAt" IS NULL;


-- ==========================================
-- 6. TESTIMONIAL CONSTRAINTS
-- ==========================================

ALTER TABLE public.testimonials
ADD CONSTRAINT testimonials_rating_valid
CHECK (
    "rating" IS NULL
    OR "rating" BETWEEN 1 AND 5
);

ALTER TABLE public.testimonials
ADD CONSTRAINT testimonials_quote_not_empty
CHECK (length(btrim("quote")) > 0);

ALTER TABLE public.testimonials
ADD CONSTRAINT testimonials_publication_consent
CHECK (
    "status" <> 'PUBLISHED'
    OR "consentAt" IS NOT NULL
);


-- ==========================================
-- 7. COMPANY SETTINGS CONSTRAINTS
-- ==========================================

-- Only one global company settings record.

ALTER TABLE public.company_settings
ADD CONSTRAINT company_settings_singleton
CHECK ("id" = 'main');

ALTER TABLE public.company_settings
ADD CONSTRAINT company_name_not_empty
CHECK (length(btrim("companyName")) > 0);

ALTER TABLE public.company_settings
ADD CONSTRAINT company_established_year_valid
CHECK ("establishedYear" BETWEEN 1800 AND 9999);

ALTER TABLE public.company_settings
ADD CONSTRAINT company_default_language_valid
CHECK ("defaultLanguage" IN ('en', 'hi', 'gu'));

ALTER TABLE public.company_settings
ADD CONSTRAINT company_latitude_valid
CHECK (
    "latitude" IS NULL
    OR "latitude" BETWEEN -90 AND 90
);

ALTER TABLE public.company_settings
ADD CONSTRAINT company_longitude_valid
CHECK (
    "longitude" IS NULL
    OR "longitude" BETWEEN -180 AND 180
);

ALTER TABLE public.company_settings
ADD CONSTRAINT company_coordinates_pair_valid
CHECK (
    ("latitude" IS NULL AND "longitude" IS NULL)
    OR
    ("latitude" IS NOT NULL AND "longitude" IS NOT NULL)
);


-- ==========================================
-- 8. CUSTOMER ENQUIRY CONSTRAINTS
-- ==========================================

ALTER TABLE public.enquiries
ADD CONSTRAINT enquiries_customer_name_not_empty
CHECK (length(btrim("customerName")) > 0);

ALTER TABLE public.enquiries
ADD CONSTRAINT enquiries_phone_not_empty
CHECK (length(btrim("phone")) > 0);

ALTER TABLE public.enquiries
ADD CONSTRAINT enquiries_language_valid
CHECK ("language" IN ('en', 'hi', 'gu'));

ALTER TABLE public.enquiry_items
ADD CONSTRAINT enquiry_items_quantity_valid
CHECK ("quantity" BETWEEN 1 AND 999);

ALTER TABLE public.enquiry_items
ADD CONSTRAINT enquiry_items_product_name_not_empty
CHECK (length(btrim("productName")) > 0);

ALTER TABLE public.enquiry_notes
ADD CONSTRAINT enquiry_notes_content_not_empty
CHECK (length(btrim("content")) > 0);


-- ==========================================
-- 9. ENQUIRY NUMBERING CONSTRAINTS
-- ==========================================

ALTER TABLE public.enquiry_sequences
ADD CONSTRAINT enquiry_sequences_number_valid
CHECK ("lastNumber" >= 0);

ALTER TABLE public.enquiry_sequences
ADD CONSTRAINT enquiry_sequences_year_valid
CHECK ("year" BETWEEN 2000 AND 9999);


-- ==========================================
-- 10. FOLLOW-UP CONSTRAINTS
-- ==========================================

ALTER TABLE public.enquiry_follow_ups
ADD CONSTRAINT follow_up_reminder_valid
CHECK (
    "reminderAt" IS NULL
    OR "reminderAt" <= "scheduledAt"
);

ALTER TABLE public.enquiry_follow_ups
ADD CONSTRAINT follow_up_title_not_empty
CHECK (length(btrim("title")) > 0);


-- ==========================================
-- 11. REVISION HISTORY CONSTRAINTS
-- ==========================================

ALTER TABLE public.content_revisions
ADD CONSTRAINT content_revision_number_positive
CHECK ("revisionNumber" > 0);

ALTER TABLE public.content_revisions
ADD CONSTRAINT content_revision_schema_positive
CHECK ("schemaVersion" > 0);


-- ==========================================
-- 12. JSON OBJECT VALIDATION
-- ==========================================

ALTER TABLE public.content_translations
ADD CONSTRAINT content_translation_object_valid
CHECK (jsonb_typeof("content") = 'object');

ALTER TABLE public.content_revisions
ADD CONSTRAINT content_revision_snapshot_valid
CHECK (jsonb_typeof("snapshot") = 'object');


-- ==========================================
-- 13. COMMON MODEL CONSTRAINTS
-- ==========================================

DO $$
DECLARE
    column_record RECORD;
BEGIN

    FOR column_record IN

        SELECT table_name, column_name

        FROM information_schema.columns

        WHERE table_schema = 'public'

        AND table_name IN (
            'admin_users',
            'media',
            'categories',
            'subcategories',
            'products',
            'product_media',
            'product_specifications',
            'projects',
            'project_media',
            'project_products',
            'gallery_items',
            'installation_locations',
            'project_locations',
            'homepage_sections',
            'homepage_section_items',
            'about_sections',
            'about_section_items',
            'clients',
            'industries',
            'testimonials',
            'company_settings',
            'documents',
            'seo_pages',
            'enquiries',
            'enquiry_items',
            'enquiry_notes',
            'enquiry_status_history',
            'enquiry_follow_ups',
            'enquiry_sequences',
            'product_translations',
            'category_translations',
            'subcategory_translations',
            'project_translations',
            'specification_translations',
            'content_translations',
            'audit_logs',
            'content_revisions'
        )

        AND column_name IN (
            'version',
            'displayOrder'
        )

    LOOP

        IF column_record.column_name = 'version' THEN

            EXECUTE format(
                'ALTER TABLE public.%I
                 ADD CONSTRAINT %I
                 CHECK (%I >= 1)',

                column_record.table_name,

                column_record.table_name ||
                '_version_positive',

                column_record.column_name
            );

        ELSE

            EXECUTE format(
                'ALTER TABLE public.%I
                 ADD CONSTRAINT %I
                 CHECK (%I >= 0)',

                column_record.table_name,

                column_record.table_name ||
                '_display_order_valid',

                column_record.column_name
            );

        END IF;

    END LOOP;

END $$;


-- ==========================================
-- 14. DATABASE ACCESS PROTECTION
-- ==========================================

DO $$
DECLARE
    table_name TEXT;
BEGIN

    FOREACH table_name IN ARRAY ARRAY[

        'admin_users',
        'media',
        'categories',
        'subcategories',
        'products',
        'product_media',
        'product_specifications',
        'projects',
        'project_media',
        'project_products',
        'gallery_items',
        'installation_locations',
        'project_locations',
        'homepage_sections',
        'homepage_section_items',
        'about_sections',
        'about_section_items',
        'clients',
        'industries',
        'testimonials',
        'company_settings',
        'documents',
        'seo_pages',
        'enquiries',
        'enquiry_items',
        'enquiry_notes',
        'enquiry_status_history',
        'enquiry_follow_ups',
        'enquiry_sequences',
        'product_translations',
        'category_translations',
        'subcategory_translations',
        'project_translations',
        'specification_translations',
        'content_translations',
        'audit_logs',
        'content_revisions'

    ]

    LOOP

        EXECUTE format(
            'ALTER TABLE public.%I
             ENABLE ROW LEVEL SECURITY',

            table_name
        );

        EXECUTE format(
            'REVOKE ALL PRIVILEGES
             ON TABLE public.%I
             FROM PUBLIC, anon,
             authenticated, service_role',

            table_name
        );

    END LOOP;

END $$;


-- ==========================================
-- END OF INITIAL SECURITY CONFIGURATION
-- ==========================================
