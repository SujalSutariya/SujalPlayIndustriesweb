BEGIN;

-- Private schema for authentication verification.

CREATE SCHEMA IF NOT EXISTS spi_auth_private;

REVOKE ALL ON SCHEMA spi_auth_private
FROM PUBLIC, anon, authenticated;

GRANT USAGE ON SCHEMA spi_auth_private
TO spi_runtime;


-- Verify session existence, identity and lifetime.

CREATE OR REPLACE FUNCTION
spi_auth_private.is_admin_session_active(

    p_session_id uuid,

    p_auth_user_id uuid

)

RETURNS boolean

LANGUAGE sql

STABLE

SECURITY DEFINER

SET search_path = pg_catalog, pg_temp

AS $$

    SELECT EXISTS (

        SELECT 1

        FROM auth.sessions AS s

        WHERE s.id = p_session_id

        AND s.user_id = p_auth_user_id

        AND s.created_at >
            now() - INTERVAL '12 hours'

    );

$$;


-- Restrict function access.

REVOKE ALL ON FUNCTION
spi_auth_private.is_admin_session_active(uuid, uuid)

FROM PUBLIC, anon, authenticated, service_role;


GRANT EXECUTE ON FUNCTION
spi_auth_private.is_admin_session_active(uuid, uuid)

TO spi_runtime;


COMMIT;