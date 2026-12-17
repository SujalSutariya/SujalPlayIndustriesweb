
BEGIN;

-- Create restricted application role.

CREATE ROLE spi_runtime
WITH
    NOLOGIN
    NOSUPERUSER
    NOCREATEDB
    NOCREATEROLE
    NOREPLICATION
    NOBYPASSRLS
    NOINHERIT;


-- Allow database connection.

GRANT CONNECT
ON DATABASE postgres
TO spi_runtime;


-- Allow access to the application schema.

GRANT USAGE
ON SCHEMA public
TO spi_runtime;


-- Configure permissions for application tables.

DO $$
DECLARE
    application_table TEXT;

BEGIN

    FOREACH application_table IN ARRAY ARRAY[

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

        -- Allow runtime access through RLS.

        EXECUTE format(

            'CREATE POLICY spi_runtime_access
             ON public.%I
             FOR ALL
             TO spi_runtime
             USING (true)
             WITH CHECK (true)',

            application_table

        );


        -- Allow application read operations.

        EXECUTE format(

            'GRANT SELECT
             ON TABLE public.%I
             TO spi_runtime',

            application_table

        );


        -- Allow application insert operations.

        EXECUTE format(

            'GRANT INSERT
             ON TABLE public.%I
             TO spi_runtime',

            application_table

        );


        -- Preserve append-only history.

        IF application_table NOT IN (

            'audit_logs',
            'content_revisions',
            'enquiry_status_history'

        ) THEN

            EXECUTE format(

                'GRANT UPDATE
                 ON TABLE public.%I
                 TO spi_runtime',

                application_table

            );

        END IF;


        -- Allow physical deletion only for
        -- replaceable relationship records.

        IF application_table IN (

            'product_media',
            'product_specifications',
            'project_media',
            'project_products',
            'project_locations',
            'homepage_section_items',
            'about_section_items',
            'enquiry_items',
            'product_translations',
            'category_translations',
            'subcategory_translations',
            'project_translations',
            'specification_translations',
            'content_translations'

        ) THEN

            EXECUTE format(

                'GRANT DELETE
                 ON TABLE public.%I
                 TO spi_runtime',

                application_table

            );

        END IF;

    END LOOP;

END $$;


-- Protect internal migration history.

REVOKE ALL PRIVILEGES
ON TABLE public."_prisma_migrations"
FROM spi_runtime;


-- Configure connection defaults.

ALTER ROLE spi_runtime
SET statement_timeout = '15s';

ALTER ROLE spi_runtime
SET lock_timeout = '5s';

ALTER ROLE spi_runtime
SET idle_in_transaction_session_timeout = '30s';

ALTER ROLE spi_runtime
SET search_path = public;

COMMIT;
