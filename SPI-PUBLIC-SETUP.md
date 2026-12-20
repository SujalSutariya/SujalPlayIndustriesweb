# SPI public website update

Apply after the admin update. Stop the public client and server, then back up the affected files. Extract this ZIP over the existing project root. The archive includes client and server paths and leaves admin, secrets, dependencies, Prisma and database records alone.

From server run npm run dev. From client run npm run dev. Use the configured public origin http://localhost:5173 and backend http://localhost:4000. The admin stays at http://localhost:5174. No translation changes or new packages are needed.

For a separate production API host, set VITE_PUBLIC_API_URL in client/.env.production to the full HTTPS public API base ending in /api/v1/public. Configure the matching CLIENT_URL on the server. If omitted in production the client uses the same origin with /api/v1/public. Run npm run build in client and configure SPA fallback on the host. No passwords belong in Vite variables.

## Data and limits

The client loads the published categories, products, projects, gallery, clients, industries, testimonials, map locations and selected company fields when opened. Refresh after an admin save. Only published products with published parent categories and any assigned published subcategories should appear. The old demo product and project arrays are replaced even for an empty catalogue. Missing images can use local illustrative artwork. The first page load waits for public data. An unavailable endpoint triggers a retry banner. The application loads the full catalogue in pages and looks up details separately.

The update connects the first hero slide, About homepage copy, manufacturing steps, selected About sections, company branding, matching catalogue/profile downloads and page-level SEO. Existing layouts, some section text and illustrative images remain fixed. Section visibility and order are not a full page builder. SEO tags are applied in the browser. Some content has local fallbacks. Translation, live deployment and all three language versions are outside this update.

## Verification

1. Publish a category, an optional child and a test product with a published cover. Verify the product listing and details on the public site. Test specifications and additional images. Refresh after archiving the test product.
2. Open Contact, enter a city first in the location field, consent and choose Submit enquiry. Check the reference against Admin > Enquiries.
3. Add a published product to the enquiry list. Confirm the quantity and consent, then submit the quotation request. Check the line item in Admin > Enquiries > Enquiry Item. Remove old demo items before testing.
4. WhatsApp, copy and email remain independent contact methods and do not create dashboard records. Direct website submissions do. A retry with an identical payload reuses its submission ID while the page is open.
5. Keep existing environment files and access policies. Check DevTools Network for failed API calls if a retry banner appears. The frontend build and simulated browser checks do not verify live Supabase access, storage or email delivery.
