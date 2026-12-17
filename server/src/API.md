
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