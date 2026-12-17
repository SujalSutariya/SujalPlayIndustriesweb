
# Sujal Play Industries — Backend API

## Base URL

Development:
http://localhost:4000/api/v1

## Architecture

Routes
→ Middleware
→ Validators
→ Controllers
→ Services
→ Prisma Client
→ PostgreSQL

## API groups

/api/v1/public
Published website content.

/api/v1/auth
Authentication endpoints. Planned.

/api/v1/admin
Protected management endpoints. Planned.

## Response structure

Successful responses:

- success
- message
- data
- meta (optional)
- requestId

Error responses:

- success
- message
- code
- details (optional)
- requestId

## Existing health endpoints

GET /api/health
GET /api/health/live

## Available versioned endpoints

GET /api/v1
GET /api/v1/public

Development only:

GET /api/v1/public/test/pagination

## Pagination

Default page: 1
Default limit: 20
Maximum limit: 100

## Supported language codes

en: English
hi: Hindi
gu: Gujarati

English is the initial enabled website language.

## Security rules

- Validate all untrusted request data.
- Use req.validated in controllers.
- Use centralized Prisma Client.
- Never expose raw database errors.
- Never log passwords or authentication tokens.
- Never expose unpublished content through public APIs.
- Never expose private customer enquiries publicly.
- All admin APIs require authentication and authorization.
- Configure rate limiting before exposing submission APIs.
- Do not expose development-only routes in production.

## Branding

Company: Sujal Play Industries
Tagline: Khushiyon Ka Khajana
Motto: Play. Learn. Grow.
## Company and Branding APIs

GET /api/v1/public/company
Returns public company information, branding,
contact details, social links and preferences.

GET /api/v1/public/company/contact
Returns public contact information and location.

GET /api/v1/public/company/branding
Returns company name, tagline, motto and media.

GET /api/v1/public/company/social
Returns public social media links.

## Document APIs

GET /api/v1/public/documents
Returns available published documents.

GET /api/v1/public/documents/:type
Returns one available document.

Supported types:

- product-catalogue
- company-profile

Unavailable or unpublished documents return 404.
Invalid document types return 422.

## SEO APIs

GET /api/v1/public/seo
Returns SEO settings for main public pages.

GET /api/v1/public/seo/:pageKey
Returns SEO information for an individual page.

Supported initial page keys:

- home
- products
- projects
- about
- gallery
- contact

## Public media

Media must be marked public and not deleted.

Unavailable media returns null.

Media size is serialized as a string.

Cloud storage configuration is completed
during Stage 18.

## Public Catalogue APIs

GET /api/v1/public/categories
Returns all published, non-deleted categories.

GET /api/v1/public/categories/:slug
Returns an individual category.

GET /api/v1/public/categories/:slug/subcategories
Returns published subcategories under a category.

GET /api/v1/public/categories/:slug/subcategories/:subcategorySlug
Returns one published subcategory.

### Query parameters

language: en, hi, gu
Default: en

Missing or unpublished translations fall back
to the original English content.

### Publication rules

- Draft categories are not publicly available.
- Archived categories are not publicly available.
- Soft-deleted categories are not publicly available.
- Subcategories require a published parent category.
- Categories without subcategories return an empty
  subcategory list.
- Unknown public query parameters are ignored.

### Media

Category images currently return null.
Cloud media integration remains pending.

### Errors

404: Requested category or subcategory unavailable.
422: Invalid slug or language.
503: Database temporarily unavailable.

## Public Product Listing APIs

GET /api/v1/public/products

Returns published and non-deleted products.

GET /api/v1/public/products/featured

Returns selected featured products.

### Product query parameters

page: Positive integer, default 1.

limit: 1 to 100, default 20.

search: Product name, code or description.

category: Category slug.

subcategory: Subcategory slug.

featured: true or false.

language: en, hi, gu.

sort:

- display-order
- name-asc
- name-desc
- newest
- oldest

### Featured product parameters

limit: 1 to 30, default 8.

language: en, hi, gu.

### Publication protection

Products must be published and not deleted.

Parent categories must be published
and not deleted.

Associated subcategories must also
be published and not deleted.

Archived categories automatically hide
their associated products from public APIs.

### Media

Product listing images currently return null.

Product media integration is pending.

### Empty results

No matching products returns HTTP 200
with an empty data array.

Invalid query parameters return HTTP 422.

## Public Product Details APIs

GET /api/v1/public/products/:category/:slug

Returns complete published product information.

GET /api/v1/public/products/:category/:slug/related

Returns related published products.

### Product details response

- Product identification
- Name and descriptions
- Category and subcategory
- Cover photograph
- Additional images
- Visible custom specifications
- Product SEO metadata
- Breadcrumb navigation
- Product enquiry information

### Query parameters

language: en, hi, gu.
Default: en.

Related products limit: 1 to 20.
Default: 4.

### Related product priority

1. Same subcategory.
2. Same category.
3. Featured products prioritized within each group.

The current product is excluded.

### Publication protection

Products and their associated categories
must be published and not soft-deleted.

Associated subcategories must also
be publicly available.

Only visible specifications are returned.

Only eligible public image media is serialized.

### Integration testing

npm run test:catalogue

Creates temporary development test records
inside a transaction and rolls them back.

Specification translations and actual storage
integration remain pending.

## Homepage and About Us Content APIs

GET /api/v1/public/homepage

Returns published and visible homepage sections
and their visible content items.

GET /api/v1/public/homepage/:sectionKey

Returns an individual homepage section.

GET /api/v1/public/about

Returns published and visible About Us sections
and their visible content items.

GET /api/v1/public/about/:sectionKey

Returns an individual About Us section.

### Query parameters

language: en, hi, gu.
Default: en.

Section text currently uses English base content.
Referenced categories support existing translations.

### Content rules

- Only published sections are returned.
- Hidden sections are excluded.
- Hidden content items are excluded.
- Sections and items follow displayOrder.
- Archived or unavailable referenced categories
  are excluded.
- Missing media currently returns null.
- Unknown public query parameters are ignored.

### Errors

404: Requested section is unavailable.
422: Invalid section key or language.
503: Database temporarily unavailable.

### Pending integration

- Section media relationships
- Content translations
- Automatic category collection mode
- Admin content editing
- Revision history management
- Dynamic React rendering

## Clientele, Industries and Testimonials APIs

GET /api/v1/public/clients

Returns published client records and eligible
public logo media.

Query parameters:

- language: en, hi, gu
- limit: 1 to 500, default 100

GET /api/v1/public/industries

Returns all published and non-deleted industries.

GET /api/v1/public/industries/:slug

Returns an individual published industry.

GET /api/v1/public/testimonials

Returns published customer testimonials.

Query parameters:

- language: en, hi, gu
- limit: 1 to 100, default 20

### Publication rules

- Draft records are excluded.
- Archived records are excluded.
- Soft-deleted records are excluded.
- Records follow displayOrder.
- Only eligible public image media is returned.
- Private customer information is not exposed.

### Media

Unavailable media returns null.

Cloud storage integration remains pending.

### Languages

English base content is currently returned.

Full translation integration remains pending.

### Errors

404: Requested industry unavailable.
422: Invalid request parameters.
503: Database temporarily unavailable.

## Public Installation Project APIs

GET /api/v1/public/projects

Returns published and non-deleted projects.

GET /api/v1/public/projects/featured

Returns published featured installations.

GET /api/v1/public/projects/sectors

Returns supported sectors and published project counts.

GET /api/v1/public/projects/:slug

Returns complete public project details.

GET /api/v1/public/projects/:slug/related

Returns related published projects.

### Project list query parameters

- page: Default 1
- limit: Default 12, maximum 100
- search: Project name, client, location or description
- sector: Supported project sector enum
- state: Case-insensitive state filter
- city: Case-insensitive city filter
- featured: true or false
- language: en, hi, gu

### Sorting

- display-order
- newest
- oldest
- name-asc
- name-desc

### Project details

Returns public project information, photographs,
scope of work, associated published equipment,
completion date, location and SEO metadata.

### Privacy

Internal project notes, exact customer addresses
and installed equipment quantities are not exposed.

### Publication rules

- Only published projects are returned.
- Soft-deleted projects are excluded.
- Private and deleted media is excluded.
- Associated equipment must be publicly available.
- Related projects prioritize the same sector.

### Integration testing

npm run test:projects

Temporary test records are created inside a
development-only transaction and rolled back.

### Pending integration

- Gallery synchronization
- India Presence map locations
- Cloud media uploads
- Protected project administration
- Dynamic frontend integration

## Public Gallery APIs

GET /api/v1/public/gallery

Returns eligible published gallery media.

GET /api/v1/public/gallery/categories

Returns categories with eligible gallery records.

### Query parameters

- page: Default 1
- limit: Default 12, maximum 100
- category: Gallery category value
- type: all, image, video
- search: Gallery title or description
- sort: display-order, newest, oldest
- language: en, hi, gu

### Publication rules

- Only published gallery entries are eligible.
- Soft-deleted gallery entries are excluded.
- Private and deleted media is excluded.
- Associated projects must be published.
- Deleted projects are excluded.
- Unavailable media URLs are omitted.

### Errors

400: Unavailable gallery category.
422: Invalid request parameters.
503: Database temporarily unavailable.

### Pending integration

- Actual cloud storage uploads
- Video thumbnails
- Automatic project media synchronization
- Database-wide duplicate protection
- Full content translations
- Non-empty gallery integration tests
- Admin gallery management
- Dynamic React integration

## India Presence APIs

GET /api/v1/public/india-presence

Returns headquarters, installation map markers
and calculated installation statistics.

GET /api/v1/public/india-presence/locations

Returns published installation markers with
valid SVG map positions.

GET /api/v1/public/india-presence/statistics

Returns unique state counts, unique city counts,
installation counts and mapped location counts.

### Publication rules

- Only published, non-deleted locations are eligible.
- Linked projects must be published and non-deleted.
- Linked projects must have showOnMap enabled.
- Headquarters is excluded from installation counts.
- Invalid map coordinates exclude the marker.
- Multiple installations in one city count as one city.

### Coordinates

mapX and mapY are percentage-based SVG positions.

latitude and longitude represent geographic coordinates.

### Testing

npm run test:presence

Tests statistics calculations without inserting
temporary installation records.

### Pending integration

- Admin map position editor
- Actual installation records
- Location translations
- Dynamic React map integration
- Database publication integration tests

## Customer Enquiry System

Planned endpoint:

POST /api/v1/public/enquiries

### Supported enquiry types

- general
- single-product
- multi-product

### Submission validation

- Customer name, phone and city are required.
- Email and organization are optional.
- Customer consent is required.
- General enquiries require requirements text.
- Product enquiries require valid product IDs.
- Product quantities must be integers from 1 to 999.
- Maximum 50 distinct products per submission.
- Duplicate product IDs are rejected.
- Unexpected request fields are rejected.
- Each submission requires a UUID submissionId.

### Validation testing

npm run test:enquiry-validation

### Implementation status

Request validation implemented.

Database persistence, reference generation,
product availability verification, idempotency,
spam protection and protected administrative
access remain pending.

The public POST endpoint is not yet registered.

## Customer Enquiry Submission

POST /api/v1/public/enquiries

Currently enabled in development only.

### Supported enquiry types

- general
- single-product
- multi-product
- new-project
- customized-equipment
- installation-support
- after-sales-support
- other

### Submission behaviour

- Customer consent is required.
- Product IDs are verified against the database.
- Only publicly available products are accepted.
- Product names and codes are retrieved server-side.
- Enquiry and item records use one transaction.
- Historical product snapshots are retained.
- Each submission has a unique submission key.
- Duplicate submissions are rejected.
- Customer data is not included in public responses.

### Response status codes

201: Enquiry created successfully.
404: Selected product unavailable.
409: Duplicate submission.
422: Invalid request body.
503: Database temporarily unavailable.

### Testing

npm run test:enquiry-validation
npm run test:enquiries

### Pending implementation

- Production rate limiting
- Spam and bot protection
- Concurrent submission integration tests
- Marketing attribution
- Reference project enquiries
- Customer notifications
- Protected admin enquiry management
- Public frontend integration

## Enquiry Security

POST /api/v1/public/enquiries

Currently restricted to development.

### Security controls

- Maximum 10 submission attempts per IP
  within a 15-minute window.
- JSON request content type required.
- Parsed enquiry payload limited to 32 KB.
- Strict request body validation.
- Customer consent required.
- Honeypot spam protection.
- Database-level submission key uniqueness.
- Atomic enquiry and enquiry item persistence.
- Customer response caching disabled.

### Additional response codes

400: Enquiry rejected.
409: Duplicate submission.
413: Payload too large.
415: Unsupported media type.
422: Validation error.
429: Rate limit exceeded.

### Testing

npm run test:enquiry-validation
npm run test:enquiries
npm run test:enquiry-security
npm run test:enquiry-concurrency

### Production requirements

- Verify reverse proxy configuration.
- Configure parser-level payload restrictions.
- Implement appropriate bot protection.
- Use shared rate-limit storage if required.
- Review logging and customer privacy.
- Complete production security verification.