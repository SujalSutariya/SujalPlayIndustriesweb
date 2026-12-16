BEGIN;

SET LOCAL search_path TO public;

-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "AdminRole" AS ENUM ('SUPER_ADMIN', 'CONTENT_MANAGER', 'SALES_MANAGER');

-- CreateEnum
CREATE TYPE "AdminStatus" AS ENUM ('ACTIVE', 'INACTIVE', 'SUSPENDED');

-- CreateEnum
CREATE TYPE "ContentStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "MediaType" AS ENUM ('IMAGE', 'VIDEO', 'DOCUMENT');

-- CreateEnum
CREATE TYPE "ProjectSector" AS ENUM ('EDUCATION', 'PUBLIC_PARK', 'RESIDENTIAL', 'INDUSTRIAL', 'CORPORATE', 'GOVERNMENT', 'CSR', 'COMMERCIAL', 'HOSPITALITY', 'OTHER');

-- CreateEnum
CREATE TYPE "ProjectStage" AS ENUM ('PLANNED', 'IN_PROGRESS', 'COMPLETED');

-- CreateEnum
CREATE TYPE "LocationType" AS ENUM ('HEADQUARTERS', 'INSTALLATION');

-- CreateEnum
CREATE TYPE "HomepageSectionType" AS ENUM ('HERO', 'CLIENTELE', 'ABOUT', 'PRODUCT_COLLECTIONS', 'INDUSTRIES', 'MANUFACTURING', 'WHY_CHOOSE', 'INDIA_PRESENCE', 'FEATURED_INSTALLATIONS', 'TESTIMONIALS', 'CLOSING_CTA');

-- CreateEnum
CREATE TYPE "AboutSectionType" AS ENUM ('HERO', 'INTRODUCTION', 'STATISTICS', 'FACILITIES', 'JOURNEY', 'INFRASTRUCTURE', 'LEADERSHIP', 'VISION_MISSION_GOAL', 'PHILOSOPHY', 'CLIENTELE', 'LOCATION', 'CLOSING_CTA');

-- CreateEnum
CREATE TYPE "DocumentType" AS ENUM ('PRODUCT_CATALOGUE', 'COMPANY_PROFILE');

-- CreateEnum
CREATE TYPE "EnquiryType" AS ENUM ('GENERAL', 'PRODUCT_QUOTATION', 'MULTIPLE_PRODUCTS', 'NEW_PROJECT', 'CUSTOMIZED_EQUIPMENT', 'INSTALLATION_SUPPORT', 'AFTER_SALES_SUPPORT', 'OTHER');

-- CreateEnum
CREATE TYPE "EnquirySource" AS ENUM ('WEBSITE', 'GOOGLE_ADS', 'ORGANIC_SEARCH', 'SOCIAL_MEDIA', 'WHATSAPP', 'PHONE', 'EMAIL', 'REFERRAL', 'EXHIBITION', 'DIRECT', 'OTHER');

-- CreateEnum
CREATE TYPE "EnquiryStatus" AS ENUM ('NEW', 'CONTACTED', 'REQUIREMENTS_RECEIVED', 'QUOTATION_SENT', 'UNDER_DISCUSSION', 'CONVERTED', 'ON_HOLD', 'LOST', 'CLOSED', 'SPAM');

-- CreateEnum
CREATE TYPE "EnquiryPriority" AS ENUM ('LOW', 'NORMAL', 'HIGH', 'URGENT');

-- CreateEnum
CREATE TYPE "FollowUpStatus" AS ENUM ('PENDING', 'COMPLETED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "FollowUpMethod" AS ENUM ('PHONE', 'WHATSAPP', 'EMAIL', 'MEETING', 'SITE_VISIT', 'OTHER');

-- CreateEnum
CREATE TYPE "TranslationLanguage" AS ENUM ('en', 'hi', 'gu');

-- CreateEnum
CREATE TYPE "TranslationStatus" AS ENUM ('DRAFT', 'PUBLISHED');

-- CreateEnum
CREATE TYPE "TranslationTarget" AS ENUM ('HOMEPAGE_SECTION', 'HOMEPAGE_SECTION_ITEM', 'ABOUT_SECTION', 'ABOUT_SECTION_ITEM', 'COMPANY_SETTINGS', 'INDUSTRY', 'CLIENT', 'TESTIMONIAL', 'GALLERY_ITEM', 'INSTALLATION_LOCATION', 'DOCUMENT', 'SEO_PAGE');

-- CreateEnum
CREATE TYPE "AuditAction" AS ENUM ('LOGIN', 'LOGOUT', 'LOGIN_FAILED', 'CREATE', 'UPDATE', 'DELETE', 'RESTORE', 'PUBLISH', 'UNPUBLISH', 'ARCHIVE', 'UPLOAD', 'REPLACE', 'IMPORT', 'EXPORT', 'STATUS_CHANGE', 'ASSIGN', 'PERMISSION_CHANGE');

-- CreateEnum
CREATE TYPE "RevisionAction" AS ENUM ('CREATE', 'UPDATE', 'PUBLISH', 'UNPUBLISH', 'ARCHIVE', 'DELETE', 'RESTORE');

-- CreateEnum
CREATE TYPE "AuditOutcome" AS ENUM ('SUCCESS', 'FAILURE');

-- CreateTable
CREATE TABLE "admin_users" (
    "id" UUID NOT NULL,
    "authUserId" UUID NOT NULL,
    "name" VARCHAR(150) NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "role" "AdminRole" NOT NULL DEFAULT 'CONTENT_MANAGER',
    "status" "AdminStatus" NOT NULL DEFAULT 'ACTIVE',
    "lastLoginAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "admin_users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "media" (
    "id" UUID NOT NULL,
    "originalName" VARCHAR(255) NOT NULL,
    "fileName" VARCHAR(255) NOT NULL,
    "bucket" VARCHAR(100) NOT NULL,
    "storagePath" TEXT NOT NULL,
    "type" "MediaType" NOT NULL,
    "mimeType" VARCHAR(100) NOT NULL,
    "sizeBytes" BIGINT NOT NULL,
    "width" INTEGER,
    "height" INTEGER,
    "title" VARCHAR(200),
    "altText" VARCHAR(300),
    "isPublic" BOOLEAN NOT NULL DEFAULT false,
    "uploadedById" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "media_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "categories" (
    "id" UUID NOT NULL,
    "name" VARCHAR(150) NOT NULL,
    "slug" VARCHAR(180) NOT NULL,
    "description" TEXT,
    "coverMediaId" UUID,
    "hasSubcategories" BOOLEAN NOT NULL DEFAULT false,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "status" "ContentStatus" NOT NULL DEFAULT 'DRAFT',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "categories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "subcategories" (
    "id" UUID NOT NULL,
    "categoryId" UUID NOT NULL,
    "name" VARCHAR(150) NOT NULL,
    "slug" VARCHAR(180) NOT NULL,
    "description" TEXT,
    "coverMediaId" UUID,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "status" "ContentStatus" NOT NULL DEFAULT 'DRAFT',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "subcategories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "products" (
    "id" UUID NOT NULL,
    "code" VARCHAR(80) NOT NULL,
    "name" VARCHAR(200) NOT NULL,
    "slug" VARCHAR(220) NOT NULL,
    "categoryId" UUID NOT NULL,
    "subcategoryId" UUID,
    "shortDescription" TEXT,
    "description" TEXT,
    "coverMediaId" UUID,
    "isFeatured" BOOLEAN NOT NULL DEFAULT false,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "status" "ContentStatus" NOT NULL DEFAULT 'DRAFT',
    "version" INTEGER NOT NULL DEFAULT 1,
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "products_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "product_media" (
    "id" UUID NOT NULL,
    "productId" UUID NOT NULL,
    "mediaId" UUID NOT NULL,
    "caption" VARCHAR(300),
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "product_media_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "product_specifications" (
    "id" UUID NOT NULL,
    "productId" UUID NOT NULL,
    "key" VARCHAR(100) NOT NULL,
    "label" VARCHAR(150) NOT NULL,
    "value" TEXT NOT NULL,
    "unit" VARCHAR(30),
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "isVisible" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "product_specifications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "projects" (
    "id" UUID NOT NULL,
    "name" VARCHAR(200) NOT NULL,
    "slug" VARCHAR(220) NOT NULL,
    "clientName" VARCHAR(200),
    "sector" "ProjectSector" NOT NULL DEFAULT 'OTHER',
    "stage" "ProjectStage" NOT NULL DEFAULT 'COMPLETED',
    "city" VARCHAR(150) NOT NULL,
    "state" VARCHAR(150) NOT NULL,
    "country" VARCHAR(100) NOT NULL DEFAULT 'India',
    "address" TEXT,
    "shortDescription" TEXT,
    "description" TEXT,
    "scopeOfWork" TEXT,
    "completionDate" DATE,
    "coverMediaId" UUID,
    "isFeatured" BOOLEAN NOT NULL DEFAULT false,
    "showOnMap" BOOLEAN NOT NULL DEFAULT false,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "status" "ContentStatus" NOT NULL DEFAULT 'DRAFT',
    "version" INTEGER NOT NULL DEFAULT 1,
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "projects_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "project_media" (
    "id" UUID NOT NULL,
    "projectId" UUID NOT NULL,
    "mediaId" UUID NOT NULL,
    "caption" VARCHAR(300),
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "project_media_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "project_products" (
    "id" UUID NOT NULL,
    "projectId" UUID NOT NULL,
    "productId" UUID NOT NULL,
    "quantity" INTEGER,
    "notes" TEXT,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "project_products_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "gallery_items" (
    "id" UUID NOT NULL,
    "mediaId" UUID NOT NULL,
    "projectId" UUID,
    "title" VARCHAR(200),
    "description" TEXT,
    "category" VARCHAR(150),
    "city" VARCHAR(150),
    "state" VARCHAR(150),
    "isFeatured" BOOLEAN NOT NULL DEFAULT false,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "status" "ContentStatus" NOT NULL DEFAULT 'DRAFT',
    "version" INTEGER NOT NULL DEFAULT 1,
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "gallery_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "installation_locations" (
    "id" UUID NOT NULL,
    "name" VARCHAR(200) NOT NULL,
    "slug" VARCHAR(220) NOT NULL,
    "type" "LocationType" NOT NULL DEFAULT 'INSTALLATION',
    "city" VARCHAR(150) NOT NULL,
    "state" VARCHAR(150) NOT NULL,
    "country" VARCHAR(100) NOT NULL DEFAULT 'India',
    "description" TEXT,
    "latitude" DECIMAL(9,6),
    "longitude" DECIMAL(9,6),
    "mapX" DECIMAL(6,3),
    "mapY" DECIMAL(6,3),
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "status" "ContentStatus" NOT NULL DEFAULT 'DRAFT',
    "version" INTEGER NOT NULL DEFAULT 1,
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "installation_locations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "project_locations" (
    "id" UUID NOT NULL,
    "projectId" UUID NOT NULL,
    "locationId" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "project_locations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "homepage_sections" (
    "id" UUID NOT NULL,
    "sectionKey" VARCHAR(100) NOT NULL,
    "type" "HomepageSectionType" NOT NULL,
    "kicker" VARCHAR(200),
    "heading" TEXT,
    "highlight" TEXT,
    "description" TEXT,
    "buttonText" VARCHAR(100),
    "buttonLink" TEXT,
    "secondaryButtonText" VARCHAR(100),
    "secondaryButtonLink" TEXT,
    "coverMediaId" UUID,
    "settings" JSONB,
    "isVisible" BOOLEAN NOT NULL DEFAULT true,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "status" "ContentStatus" NOT NULL DEFAULT 'DRAFT',
    "version" INTEGER NOT NULL DEFAULT 1,
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "homepage_sections_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "homepage_section_items" (
    "id" UUID NOT NULL,
    "sectionId" UUID NOT NULL,
    "itemKey" VARCHAR(100) NOT NULL,
    "title" VARCHAR(250),
    "subtitle" VARCHAR(250),
    "description" TEXT,
    "value" VARCHAR(150),
    "icon" VARCHAR(100),
    "mediaId" UUID,
    "categoryId" UUID,
    "projectId" UUID,
    "linkText" VARCHAR(100),
    "linkUrl" TEXT,
    "settings" JSONB,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "isVisible" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "homepage_section_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "about_sections" (
    "id" UUID NOT NULL,
    "sectionKey" VARCHAR(100) NOT NULL,
    "type" "AboutSectionType" NOT NULL,
    "kicker" VARCHAR(200),
    "heading" TEXT,
    "highlight" TEXT,
    "description" TEXT,
    "coverMediaId" UUID,
    "settings" JSONB,
    "isVisible" BOOLEAN NOT NULL DEFAULT true,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "status" "ContentStatus" NOT NULL DEFAULT 'DRAFT',
    "version" INTEGER NOT NULL DEFAULT 1,
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "about_sections_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "about_section_items" (
    "id" UUID NOT NULL,
    "sectionId" UUID NOT NULL,
    "itemKey" VARCHAR(100) NOT NULL,
    "title" VARCHAR(250),
    "subtitle" VARCHAR(250),
    "description" TEXT,
    "value" VARCHAR(150),
    "yearLabel" VARCHAR(50),
    "icon" VARCHAR(100),
    "mediaId" UUID,
    "settings" JSONB,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "isVisible" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "about_section_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "clients" (
    "id" UUID NOT NULL,
    "name" VARCHAR(200) NOT NULL,
    "slug" VARCHAR(220) NOT NULL,
    "description" TEXT,
    "websiteUrl" TEXT,
    "sector" VARCHAR(150),
    "logoMediaId" UUID,
    "showOnHomepage" BOOLEAN NOT NULL DEFAULT true,
    "showOnAbout" BOOLEAN NOT NULL DEFAULT true,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "status" "ContentStatus" NOT NULL DEFAULT 'DRAFT',
    "version" INTEGER NOT NULL DEFAULT 1,
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "clients_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "industries" (
    "id" UUID NOT NULL,
    "name" VARCHAR(200) NOT NULL,
    "slug" VARCHAR(220) NOT NULL,
    "shortDescription" TEXT,
    "description" TEXT,
    "imageMediaId" UUID,
    "icon" VARCHAR(100),
    "linkUrl" TEXT,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "status" "ContentStatus" NOT NULL DEFAULT 'DRAFT',
    "version" INTEGER NOT NULL DEFAULT 1,
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "industries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "testimonials" (
    "id" UUID NOT NULL,
    "customerName" VARCHAR(150) NOT NULL,
    "designation" VARCHAR(150),
    "organization" VARCHAR(200),
    "city" VARCHAR(150),
    "state" VARCHAR(150),
    "quote" TEXT NOT NULL,
    "rating" INTEGER,
    "imageMediaId" UUID,
    "consentAt" TIMESTAMP(3),
    "reviewDate" DATE,
    "showOnHomepage" BOOLEAN NOT NULL DEFAULT true,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "status" "ContentStatus" NOT NULL DEFAULT 'DRAFT',
    "version" INTEGER NOT NULL DEFAULT 1,
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "testimonials_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "company_settings" (
    "id" VARCHAR(50) NOT NULL DEFAULT 'main',
    "companyName" VARCHAR(200) NOT NULL DEFAULT 'Sujal Play Industries',
    "tagline" TEXT NOT NULL DEFAULT 'Designed for Better Living',
    "motto" TEXT NOT NULL DEFAULT 'Play. Learn. Grow.',
    "establishedYear" INTEGER NOT NULL DEFAULT 2005,
    "proprietorName" VARCHAR(150),
    "companyDescription" TEXT,
    "footerDescription" TEXT,
    "gstin" VARCHAR(15),
    "phone" VARCHAR(30),
    "alternatePhone" VARCHAR(30),
    "whatsapp" VARCHAR(30),
    "email" VARCHAR(255),
    "alternateEmail" VARCHAR(255),
    "address" TEXT,
    "city" VARCHAR(150),
    "state" VARCHAR(150),
    "postalCode" VARCHAR(20),
    "country" VARCHAR(100) NOT NULL DEFAULT 'India',
    "googleMapsUrl" TEXT,
    "directionsUrl" TEXT,
    "googleMapsEmbedUrl" TEXT,
    "latitude" DECIMAL(9,6),
    "longitude" DECIMAL(9,6),
    "instagramUrl" TEXT,
    "facebookUrl" TEXT,
    "linkedinUrl" TEXT,
    "youtubeUrl" TEXT,
    "businessHours" JSONB,
    "enabledLanguages" JSONB,
    "logoMediaId" UUID,
    "footerLogoMediaId" UUID,
    "faviconMediaId" UUID,
    "indiaMapMediaId" UUID,
    "showContactBar" BOOLEAN NOT NULL DEFAULT true,
    "showWhatsApp" BOOLEAN NOT NULL DEFAULT true,
    "showCatalogue" BOOLEAN NOT NULL DEFAULT true,
    "defaultLanguage" VARCHAR(10) NOT NULL DEFAULT 'en',
    "version" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "company_settings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "documents" (
    "id" UUID NOT NULL,
    "type" "DocumentType" NOT NULL,
    "title" VARCHAR(200) NOT NULL,
    "description" TEXT,
    "mediaId" UUID,
    "downloadName" VARCHAR(255),
    "isDownloadable" BOOLEAN NOT NULL DEFAULT true,
    "status" "ContentStatus" NOT NULL DEFAULT 'DRAFT',
    "version" INTEGER NOT NULL DEFAULT 1,
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "documents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "seo_pages" (
    "id" UUID NOT NULL,
    "pageKey" VARCHAR(150) NOT NULL,
    "pagePath" TEXT NOT NULL,
    "metaTitle" VARCHAR(250),
    "metaDescription" TEXT,
    "canonicalUrl" TEXT,
    "ogTitle" VARCHAR(250),
    "ogDescription" TEXT,
    "ogImageMediaId" UUID,
    "allowIndexing" BOOLEAN NOT NULL DEFAULT true,
    "allowFollowing" BOOLEAN NOT NULL DEFAULT true,
    "version" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "seo_pages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "enquiries" (
    "id" UUID NOT NULL,
    "enquiryNumber" VARCHAR(50) NOT NULL,
    "submissionKey" UUID,
    "customerName" VARCHAR(150) NOT NULL,
    "organization" VARCHAR(200),
    "designation" VARCHAR(150),
    "phone" VARCHAR(30) NOT NULL,
    "alternatePhone" VARCHAR(30),
    "email" VARCHAR(255),
    "installationLocation" TEXT,
    "city" VARCHAR(150),
    "state" VARCHAR(150),
    "postalCode" VARCHAR(20),
    "country" VARCHAR(100) NOT NULL DEFAULT 'India',
    "type" "EnquiryType" NOT NULL DEFAULT 'GENERAL',
    "source" "EnquirySource" NOT NULL DEFAULT 'WEBSITE',
    "projectType" VARCHAR(150),
    "requirements" TEXT,
    "referenceProjectId" UUID,
    "referenceProjectName" VARCHAR(200),
    "preferredContactMethod" "FollowUpMethod",
    "utmSource" VARCHAR(250),
    "utmMedium" VARCHAR(250),
    "utmCampaign" VARCHAR(250),
    "utmTerm" VARCHAR(250),
    "utmContent" VARCHAR(250),
    "gclid" VARCHAR(512),
    "gbraid" VARCHAR(512),
    "wbraid" VARCHAR(512),
    "landingPage" TEXT,
    "referrerUrl" TEXT,
    "language" VARCHAR(10) NOT NULL DEFAULT 'en',
    "consentAt" TIMESTAMP(3),
    "consentVersion" VARCHAR(50),
    "status" "EnquiryStatus" NOT NULL DEFAULT 'NEW',
    "priority" "EnquiryPriority" NOT NULL DEFAULT 'NORMAL',
    "assignedToId" UUID,
    "createdById" UUID,
    "quotationReference" VARCHAR(100),
    "firstContactedAt" TIMESTAMP(3),
    "lastContactedAt" TIMESTAMP(3),
    "quotationSentAt" TIMESTAMP(3),
    "convertedAt" TIMESTAMP(3),
    "closedAt" TIMESTAMP(3),
    "closingReason" TEXT,
    "version" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "enquiries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "enquiry_items" (
    "id" UUID NOT NULL,
    "enquiryId" UUID NOT NULL,
    "productId" UUID,
    "productName" VARCHAR(200) NOT NULL,
    "productCode" VARCHAR(80),
    "categoryName" VARCHAR(150),
    "subcategoryName" VARCHAR(150),
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "requirements" TEXT,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "enquiry_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "enquiry_notes" (
    "id" UUID NOT NULL,
    "enquiryId" UUID NOT NULL,
    "authorId" UUID,
    "content" TEXT NOT NULL,
    "isPinned" BOOLEAN NOT NULL DEFAULT false,
    "version" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "enquiry_notes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "enquiry_status_history" (
    "id" UUID NOT NULL,
    "enquiryId" UUID NOT NULL,
    "changedById" UUID,
    "previousStatus" "EnquiryStatus",
    "newStatus" "EnquiryStatus" NOT NULL,
    "reason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "enquiry_status_history_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "enquiry_follow_ups" (
    "id" UUID NOT NULL,
    "enquiryId" UUID NOT NULL,
    "assignedToId" UUID,
    "createdById" UUID,
    "title" VARCHAR(200) NOT NULL,
    "description" TEXT,
    "method" "FollowUpMethod" NOT NULL DEFAULT 'PHONE',
    "scheduledAt" TIMESTAMP(3) NOT NULL,
    "reminderAt" TIMESTAMP(3),
    "reminderSentAt" TIMESTAMP(3),
    "status" "FollowUpStatus" NOT NULL DEFAULT 'PENDING',
    "outcome" TEXT,
    "completedAt" TIMESTAMP(3),
    "cancelledAt" TIMESTAMP(3),
    "version" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "enquiry_follow_ups_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "enquiry_sequences" (
    "year" INTEGER NOT NULL,
    "lastNumber" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "enquiry_sequences_pkey" PRIMARY KEY ("year")
);

-- CreateTable
CREATE TABLE "product_translations" (
    "id" UUID NOT NULL,
    "productId" UUID NOT NULL,
    "language" "TranslationLanguage" NOT NULL,
    "name" VARCHAR(200),
    "shortDescription" TEXT,
    "description" TEXT,
    "metaTitle" VARCHAR(250),
    "metaDescription" TEXT,
    "status" "TranslationStatus" NOT NULL DEFAULT 'DRAFT',
    "version" INTEGER NOT NULL DEFAULT 1,
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "product_translations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "category_translations" (
    "id" UUID NOT NULL,
    "categoryId" UUID NOT NULL,
    "language" "TranslationLanguage" NOT NULL,
    "name" VARCHAR(150),
    "description" TEXT,
    "metaTitle" VARCHAR(250),
    "metaDescription" TEXT,
    "status" "TranslationStatus" NOT NULL DEFAULT 'DRAFT',
    "version" INTEGER NOT NULL DEFAULT 1,
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "category_translations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "subcategory_translations" (
    "id" UUID NOT NULL,
    "subcategoryId" UUID NOT NULL,
    "language" "TranslationLanguage" NOT NULL,
    "name" VARCHAR(150),
    "description" TEXT,
    "metaTitle" VARCHAR(250),
    "metaDescription" TEXT,
    "status" "TranslationStatus" NOT NULL DEFAULT 'DRAFT',
    "version" INTEGER NOT NULL DEFAULT 1,
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "subcategory_translations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "project_translations" (
    "id" UUID NOT NULL,
    "projectId" UUID NOT NULL,
    "language" "TranslationLanguage" NOT NULL,
    "name" VARCHAR(200),
    "shortDescription" TEXT,
    "description" TEXT,
    "scopeOfWork" TEXT,
    "metaTitle" VARCHAR(250),
    "metaDescription" TEXT,
    "status" "TranslationStatus" NOT NULL DEFAULT 'DRAFT',
    "version" INTEGER NOT NULL DEFAULT 1,
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "project_translations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "specification_translations" (
    "id" UUID NOT NULL,
    "specificationId" UUID NOT NULL,
    "language" "TranslationLanguage" NOT NULL,
    "label" VARCHAR(150),
    "value" TEXT,
    "unit" VARCHAR(30),
    "status" "TranslationStatus" NOT NULL DEFAULT 'DRAFT',
    "version" INTEGER NOT NULL DEFAULT 1,
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "specification_translations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "content_translations" (
    "id" UUID NOT NULL,
    "targetType" "TranslationTarget" NOT NULL,
    "targetId" VARCHAR(100) NOT NULL,
    "language" "TranslationLanguage" NOT NULL,
    "content" JSONB NOT NULL,
    "status" "TranslationStatus" NOT NULL DEFAULT 'DRAFT',
    "version" INTEGER NOT NULL DEFAULT 1,
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "content_translations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit_logs" (
    "id" UUID NOT NULL,
    "actorId" UUID,
    "actorName" VARCHAR(150),
    "actorRole" "AdminRole",
    "action" "AuditAction" NOT NULL,
    "outcome" "AuditOutcome" NOT NULL DEFAULT 'SUCCESS',
    "entityType" VARCHAR(100),
    "entityId" VARCHAR(100),
    "entityLabel" VARCHAR(250),
    "description" TEXT,
    "metadata" JSONB,
    "requestId" VARCHAR(100),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "content_revisions" (
    "id" UUID NOT NULL,
    "entityType" VARCHAR(100) NOT NULL,
    "entityId" VARCHAR(100) NOT NULL,
    "entityLabel" VARCHAR(250),
    "revisionNumber" INTEGER NOT NULL,
    "action" "RevisionAction" NOT NULL,
    "snapshot" JSONB NOT NULL,
    "schemaVersion" INTEGER NOT NULL DEFAULT 1,
    "changeSummary" TEXT,
    "createdById" UUID,
    "createdByName" VARCHAR(150),
    "restoredFromId" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "content_revisions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "admin_users_authUserId_key" ON "admin_users"("authUserId");

-- CreateIndex
CREATE UNIQUE INDEX "admin_users_email_key" ON "admin_users"("email");

-- CreateIndex
CREATE INDEX "admin_users_role_status_idx" ON "admin_users"("role", "status");

-- CreateIndex
CREATE INDEX "media_type_deletedAt_idx" ON "media"("type", "deletedAt");

-- CreateIndex
CREATE INDEX "media_createdAt_idx" ON "media"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "media_bucket_storagePath_key" ON "media"("bucket", "storagePath");

-- CreateIndex
CREATE UNIQUE INDEX "categories_slug_key" ON "categories"("slug");

-- CreateIndex
CREATE INDEX "categories_status_deletedAt_displayOrder_idx" ON "categories"("status", "deletedAt", "displayOrder");

-- CreateIndex
CREATE INDEX "subcategories_categoryId_status_deletedAt_displayOrder_idx" ON "subcategories"("categoryId", "status", "deletedAt", "displayOrder");

-- CreateIndex
CREATE UNIQUE INDEX "subcategories_categoryId_slug_key" ON "subcategories"("categoryId", "slug");

-- CreateIndex
CREATE UNIQUE INDEX "subcategories_id_categoryId_key" ON "subcategories"("id", "categoryId");

-- CreateIndex
CREATE UNIQUE INDEX "products_code_key" ON "products"("code");

-- CreateIndex
CREATE INDEX "products_categoryId_status_deletedAt_displayOrder_idx" ON "products"("categoryId", "status", "deletedAt", "displayOrder");

-- CreateIndex
CREATE INDEX "products_subcategoryId_status_idx" ON "products"("subcategoryId", "status");

-- CreateIndex
CREATE INDEX "products_isFeatured_status_idx" ON "products"("isFeatured", "status");

-- CreateIndex
CREATE INDEX "products_createdAt_idx" ON "products"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "products_categoryId_slug_key" ON "products"("categoryId", "slug");

-- CreateIndex
CREATE INDEX "product_media_productId_displayOrder_idx" ON "product_media"("productId", "displayOrder");

-- CreateIndex
CREATE INDEX "product_media_mediaId_idx" ON "product_media"("mediaId");

-- CreateIndex
CREATE UNIQUE INDEX "product_media_productId_mediaId_key" ON "product_media"("productId", "mediaId");

-- CreateIndex
CREATE INDEX "product_specifications_productId_displayOrder_idx" ON "product_specifications"("productId", "displayOrder");

-- CreateIndex
CREATE UNIQUE INDEX "product_specifications_productId_key_key" ON "product_specifications"("productId", "key");

-- CreateIndex
CREATE UNIQUE INDEX "projects_slug_key" ON "projects"("slug");

-- CreateIndex
CREATE INDEX "projects_status_deletedAt_displayOrder_idx" ON "projects"("status", "deletedAt", "displayOrder");

-- CreateIndex
CREATE INDEX "projects_sector_status_idx" ON "projects"("sector", "status");

-- CreateIndex
CREATE INDEX "projects_state_city_idx" ON "projects"("state", "city");

-- CreateIndex
CREATE INDEX "projects_isFeatured_status_idx" ON "projects"("isFeatured", "status");

-- CreateIndex
CREATE INDEX "projects_showOnMap_status_idx" ON "projects"("showOnMap", "status");

-- CreateIndex
CREATE INDEX "projects_completionDate_idx" ON "projects"("completionDate");

-- CreateIndex
CREATE INDEX "project_media_projectId_displayOrder_idx" ON "project_media"("projectId", "displayOrder");

-- CreateIndex
CREATE INDEX "project_media_mediaId_idx" ON "project_media"("mediaId");

-- CreateIndex
CREATE UNIQUE INDEX "project_media_projectId_mediaId_key" ON "project_media"("projectId", "mediaId");

-- CreateIndex
CREATE INDEX "project_products_projectId_displayOrder_idx" ON "project_products"("projectId", "displayOrder");

-- CreateIndex
CREATE INDEX "project_products_productId_idx" ON "project_products"("productId");

-- CreateIndex
CREATE UNIQUE INDEX "project_products_projectId_productId_key" ON "project_products"("projectId", "productId");

-- CreateIndex
CREATE INDEX "gallery_items_status_deletedAt_displayOrder_idx" ON "gallery_items"("status", "deletedAt", "displayOrder");

-- CreateIndex
CREATE INDEX "gallery_items_projectId_idx" ON "gallery_items"("projectId");

-- CreateIndex
CREATE INDEX "gallery_items_mediaId_idx" ON "gallery_items"("mediaId");

-- CreateIndex
CREATE INDEX "gallery_items_category_status_idx" ON "gallery_items"("category", "status");

-- CreateIndex
CREATE INDEX "gallery_items_isFeatured_status_idx" ON "gallery_items"("isFeatured", "status");

-- CreateIndex
CREATE UNIQUE INDEX "installation_locations_slug_key" ON "installation_locations"("slug");

-- CreateIndex
CREATE INDEX "installation_locations_status_deletedAt_displayOrder_idx" ON "installation_locations"("status", "deletedAt", "displayOrder");

-- CreateIndex
CREATE INDEX "installation_locations_state_city_idx" ON "installation_locations"("state", "city");

-- CreateIndex
CREATE INDEX "installation_locations_type_status_idx" ON "installation_locations"("type", "status");

-- CreateIndex
CREATE INDEX "project_locations_locationId_idx" ON "project_locations"("locationId");

-- CreateIndex
CREATE UNIQUE INDEX "project_locations_projectId_locationId_key" ON "project_locations"("projectId", "locationId");

-- CreateIndex
CREATE UNIQUE INDEX "homepage_sections_sectionKey_key" ON "homepage_sections"("sectionKey");

-- CreateIndex
CREATE INDEX "homepage_sections_status_isVisible_displayOrder_idx" ON "homepage_sections"("status", "isVisible", "displayOrder");

-- CreateIndex
CREATE INDEX "homepage_section_items_sectionId_isVisible_displayOrder_idx" ON "homepage_section_items"("sectionId", "isVisible", "displayOrder");

-- CreateIndex
CREATE INDEX "homepage_section_items_mediaId_idx" ON "homepage_section_items"("mediaId");

-- CreateIndex
CREATE INDEX "homepage_section_items_categoryId_idx" ON "homepage_section_items"("categoryId");

-- CreateIndex
CREATE INDEX "homepage_section_items_projectId_idx" ON "homepage_section_items"("projectId");

-- CreateIndex
CREATE UNIQUE INDEX "homepage_section_items_sectionId_itemKey_key" ON "homepage_section_items"("sectionId", "itemKey");

-- CreateIndex
CREATE UNIQUE INDEX "about_sections_sectionKey_key" ON "about_sections"("sectionKey");

-- CreateIndex
CREATE INDEX "about_sections_status_isVisible_displayOrder_idx" ON "about_sections"("status", "isVisible", "displayOrder");

-- CreateIndex
CREATE INDEX "about_section_items_sectionId_isVisible_displayOrder_idx" ON "about_section_items"("sectionId", "isVisible", "displayOrder");

-- CreateIndex
CREATE INDEX "about_section_items_mediaId_idx" ON "about_section_items"("mediaId");

-- CreateIndex
CREATE UNIQUE INDEX "about_section_items_sectionId_itemKey_key" ON "about_section_items"("sectionId", "itemKey");

-- CreateIndex
CREATE UNIQUE INDEX "clients_slug_key" ON "clients"("slug");

-- CreateIndex
CREATE INDEX "clients_status_deletedAt_displayOrder_idx" ON "clients"("status", "deletedAt", "displayOrder");

-- CreateIndex
CREATE INDEX "clients_showOnHomepage_status_idx" ON "clients"("showOnHomepage", "status");

-- CreateIndex
CREATE INDEX "clients_showOnAbout_status_idx" ON "clients"("showOnAbout", "status");

-- CreateIndex
CREATE INDEX "clients_logoMediaId_idx" ON "clients"("logoMediaId");

-- CreateIndex
CREATE UNIQUE INDEX "industries_slug_key" ON "industries"("slug");

-- CreateIndex
CREATE INDEX "industries_status_deletedAt_displayOrder_idx" ON "industries"("status", "deletedAt", "displayOrder");

-- CreateIndex
CREATE INDEX "industries_imageMediaId_idx" ON "industries"("imageMediaId");

-- CreateIndex
CREATE INDEX "testimonials_status_deletedAt_displayOrder_idx" ON "testimonials"("status", "deletedAt", "displayOrder");

-- CreateIndex
CREATE INDEX "testimonials_showOnHomepage_status_idx" ON "testimonials"("showOnHomepage", "status");

-- CreateIndex
CREATE INDEX "testimonials_imageMediaId_idx" ON "testimonials"("imageMediaId");

-- CreateIndex
CREATE UNIQUE INDEX "documents_type_key" ON "documents"("type");

-- CreateIndex
CREATE INDEX "documents_status_idx" ON "documents"("status");

-- CreateIndex
CREATE INDEX "documents_mediaId_idx" ON "documents"("mediaId");

-- CreateIndex
CREATE UNIQUE INDEX "seo_pages_pageKey_key" ON "seo_pages"("pageKey");

-- CreateIndex
CREATE UNIQUE INDEX "seo_pages_pagePath_key" ON "seo_pages"("pagePath");

-- CreateIndex
CREATE INDEX "seo_pages_ogImageMediaId_idx" ON "seo_pages"("ogImageMediaId");

-- CreateIndex
CREATE UNIQUE INDEX "enquiries_enquiryNumber_key" ON "enquiries"("enquiryNumber");

-- CreateIndex
CREATE UNIQUE INDEX "enquiries_submissionKey_key" ON "enquiries"("submissionKey");

-- CreateIndex
CREATE INDEX "enquiries_status_deletedAt_createdAt_idx" ON "enquiries"("status", "deletedAt", "createdAt");

-- CreateIndex
CREATE INDEX "enquiries_assignedToId_status_idx" ON "enquiries"("assignedToId", "status");

-- CreateIndex
CREATE INDEX "enquiries_priority_status_idx" ON "enquiries"("priority", "status");

-- CreateIndex
CREATE INDEX "enquiries_source_createdAt_idx" ON "enquiries"("source", "createdAt");

-- CreateIndex
CREATE INDEX "enquiries_type_createdAt_idx" ON "enquiries"("type", "createdAt");

-- CreateIndex
CREATE INDEX "enquiries_phone_idx" ON "enquiries"("phone");

-- CreateIndex
CREATE INDEX "enquiries_email_idx" ON "enquiries"("email");

-- CreateIndex
CREATE INDEX "enquiries_createdAt_idx" ON "enquiries"("createdAt");

-- CreateIndex
CREATE INDEX "enquiries_referenceProjectId_idx" ON "enquiries"("referenceProjectId");

-- CreateIndex
CREATE INDEX "enquiry_items_enquiryId_displayOrder_idx" ON "enquiry_items"("enquiryId", "displayOrder");

-- CreateIndex
CREATE INDEX "enquiry_items_productId_idx" ON "enquiry_items"("productId");

-- CreateIndex
CREATE INDEX "enquiry_notes_enquiryId_deletedAt_createdAt_idx" ON "enquiry_notes"("enquiryId", "deletedAt", "createdAt");

-- CreateIndex
CREATE INDEX "enquiry_notes_authorId_idx" ON "enquiry_notes"("authorId");

-- CreateIndex
CREATE INDEX "enquiry_status_history_enquiryId_createdAt_idx" ON "enquiry_status_history"("enquiryId", "createdAt");

-- CreateIndex
CREATE INDEX "enquiry_status_history_changedById_idx" ON "enquiry_status_history"("changedById");

-- CreateIndex
CREATE INDEX "enquiry_status_history_newStatus_createdAt_idx" ON "enquiry_status_history"("newStatus", "createdAt");

-- CreateIndex
CREATE INDEX "enquiry_follow_ups_status_scheduledAt_idx" ON "enquiry_follow_ups"("status", "scheduledAt");

-- CreateIndex
CREATE INDEX "enquiry_follow_ups_assignedToId_status_scheduledAt_idx" ON "enquiry_follow_ups"("assignedToId", "status", "scheduledAt");

-- CreateIndex
CREATE INDEX "enquiry_follow_ups_enquiryId_scheduledAt_idx" ON "enquiry_follow_ups"("enquiryId", "scheduledAt");

-- CreateIndex
CREATE INDEX "enquiry_follow_ups_reminderAt_reminderSentAt_idx" ON "enquiry_follow_ups"("reminderAt", "reminderSentAt");

-- CreateIndex
CREATE INDEX "product_translations_language_status_idx" ON "product_translations"("language", "status");

-- CreateIndex
CREATE UNIQUE INDEX "product_translations_productId_language_key" ON "product_translations"("productId", "language");

-- CreateIndex
CREATE INDEX "category_translations_language_status_idx" ON "category_translations"("language", "status");

-- CreateIndex
CREATE UNIQUE INDEX "category_translations_categoryId_language_key" ON "category_translations"("categoryId", "language");

-- CreateIndex
CREATE INDEX "subcategory_translations_language_status_idx" ON "subcategory_translations"("language", "status");

-- CreateIndex
CREATE UNIQUE INDEX "subcategory_translations_subcategoryId_language_key" ON "subcategory_translations"("subcategoryId", "language");

-- CreateIndex
CREATE INDEX "project_translations_language_status_idx" ON "project_translations"("language", "status");

-- CreateIndex
CREATE UNIQUE INDEX "project_translations_projectId_language_key" ON "project_translations"("projectId", "language");

-- CreateIndex
CREATE INDEX "specification_translations_language_status_idx" ON "specification_translations"("language", "status");

-- CreateIndex
CREATE UNIQUE INDEX "specification_translations_specificationId_language_key" ON "specification_translations"("specificationId", "language");

-- CreateIndex
CREATE INDEX "content_translations_targetType_language_status_idx" ON "content_translations"("targetType", "language", "status");

-- CreateIndex
CREATE INDEX "content_translations_targetId_idx" ON "content_translations"("targetId");

-- CreateIndex
CREATE UNIQUE INDEX "content_translations_targetType_targetId_language_key" ON "content_translations"("targetType", "targetId", "language");

-- CreateIndex
CREATE INDEX "audit_logs_actorId_createdAt_idx" ON "audit_logs"("actorId", "createdAt");

-- CreateIndex
CREATE INDEX "audit_logs_action_createdAt_idx" ON "audit_logs"("action", "createdAt");

-- CreateIndex
CREATE INDEX "audit_logs_entityType_entityId_createdAt_idx" ON "audit_logs"("entityType", "entityId", "createdAt");

-- CreateIndex
CREATE INDEX "audit_logs_outcome_createdAt_idx" ON "audit_logs"("outcome", "createdAt");

-- CreateIndex
CREATE INDEX "audit_logs_createdAt_idx" ON "audit_logs"("createdAt");

-- CreateIndex
CREATE INDEX "audit_logs_requestId_idx" ON "audit_logs"("requestId");

-- CreateIndex
CREATE INDEX "content_revisions_entityType_entityId_createdAt_idx" ON "content_revisions"("entityType", "entityId", "createdAt");

-- CreateIndex
CREATE INDEX "content_revisions_createdById_createdAt_idx" ON "content_revisions"("createdById", "createdAt");

-- CreateIndex
CREATE INDEX "content_revisions_restoredFromId_idx" ON "content_revisions"("restoredFromId");

-- CreateIndex
CREATE INDEX "content_revisions_createdAt_idx" ON "content_revisions"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "content_revisions_entityType_entityId_revisionNumber_key" ON "content_revisions"("entityType", "entityId", "revisionNumber");

-- AddForeignKey
ALTER TABLE "media" ADD CONSTRAINT "media_uploadedById_fkey" FOREIGN KEY ("uploadedById") REFERENCES "admin_users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "categories" ADD CONSTRAINT "categories_coverMediaId_fkey" FOREIGN KEY ("coverMediaId") REFERENCES "media"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "subcategories" ADD CONSTRAINT "subcategories_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "subcategories" ADD CONSTRAINT "subcategories_coverMediaId_fkey" FOREIGN KEY ("coverMediaId") REFERENCES "media"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "products" ADD CONSTRAINT "products_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "products" ADD CONSTRAINT "products_subcategoryId_categoryId_fkey" FOREIGN KEY ("subcategoryId", "categoryId") REFERENCES "subcategories"("id", "categoryId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "products" ADD CONSTRAINT "products_coverMediaId_fkey" FOREIGN KEY ("coverMediaId") REFERENCES "media"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product_media" ADD CONSTRAINT "product_media_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product_media" ADD CONSTRAINT "product_media_mediaId_fkey" FOREIGN KEY ("mediaId") REFERENCES "media"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product_specifications" ADD CONSTRAINT "product_specifications_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "projects" ADD CONSTRAINT "projects_coverMediaId_fkey" FOREIGN KEY ("coverMediaId") REFERENCES "media"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_media" ADD CONSTRAINT "project_media_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_media" ADD CONSTRAINT "project_media_mediaId_fkey" FOREIGN KEY ("mediaId") REFERENCES "media"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_products" ADD CONSTRAINT "project_products_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_products" ADD CONSTRAINT "project_products_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "gallery_items" ADD CONSTRAINT "gallery_items_mediaId_fkey" FOREIGN KEY ("mediaId") REFERENCES "media"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "gallery_items" ADD CONSTRAINT "gallery_items_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "projects"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_locations" ADD CONSTRAINT "project_locations_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_locations" ADD CONSTRAINT "project_locations_locationId_fkey" FOREIGN KEY ("locationId") REFERENCES "installation_locations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "homepage_sections" ADD CONSTRAINT "homepage_sections_coverMediaId_fkey" FOREIGN KEY ("coverMediaId") REFERENCES "media"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "homepage_section_items" ADD CONSTRAINT "homepage_section_items_sectionId_fkey" FOREIGN KEY ("sectionId") REFERENCES "homepage_sections"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "homepage_section_items" ADD CONSTRAINT "homepage_section_items_mediaId_fkey" FOREIGN KEY ("mediaId") REFERENCES "media"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "homepage_section_items" ADD CONSTRAINT "homepage_section_items_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "homepage_section_items" ADD CONSTRAINT "homepage_section_items_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "projects"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "about_sections" ADD CONSTRAINT "about_sections_coverMediaId_fkey" FOREIGN KEY ("coverMediaId") REFERENCES "media"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "about_section_items" ADD CONSTRAINT "about_section_items_sectionId_fkey" FOREIGN KEY ("sectionId") REFERENCES "about_sections"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "about_section_items" ADD CONSTRAINT "about_section_items_mediaId_fkey" FOREIGN KEY ("mediaId") REFERENCES "media"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "clients" ADD CONSTRAINT "clients_logoMediaId_fkey" FOREIGN KEY ("logoMediaId") REFERENCES "media"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "industries" ADD CONSTRAINT "industries_imageMediaId_fkey" FOREIGN KEY ("imageMediaId") REFERENCES "media"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "testimonials" ADD CONSTRAINT "testimonials_imageMediaId_fkey" FOREIGN KEY ("imageMediaId") REFERENCES "media"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "company_settings" ADD CONSTRAINT "company_settings_logoMediaId_fkey" FOREIGN KEY ("logoMediaId") REFERENCES "media"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "company_settings" ADD CONSTRAINT "company_settings_footerLogoMediaId_fkey" FOREIGN KEY ("footerLogoMediaId") REFERENCES "media"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "company_settings" ADD CONSTRAINT "company_settings_faviconMediaId_fkey" FOREIGN KEY ("faviconMediaId") REFERENCES "media"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "company_settings" ADD CONSTRAINT "company_settings_indiaMapMediaId_fkey" FOREIGN KEY ("indiaMapMediaId") REFERENCES "media"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "documents" ADD CONSTRAINT "documents_mediaId_fkey" FOREIGN KEY ("mediaId") REFERENCES "media"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "seo_pages" ADD CONSTRAINT "seo_pages_ogImageMediaId_fkey" FOREIGN KEY ("ogImageMediaId") REFERENCES "media"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "enquiries" ADD CONSTRAINT "enquiries_assignedToId_fkey" FOREIGN KEY ("assignedToId") REFERENCES "admin_users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "enquiries" ADD CONSTRAINT "enquiries_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "admin_users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "enquiries" ADD CONSTRAINT "enquiries_referenceProjectId_fkey" FOREIGN KEY ("referenceProjectId") REFERENCES "projects"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "enquiry_items" ADD CONSTRAINT "enquiry_items_enquiryId_fkey" FOREIGN KEY ("enquiryId") REFERENCES "enquiries"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "enquiry_items" ADD CONSTRAINT "enquiry_items_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "enquiry_notes" ADD CONSTRAINT "enquiry_notes_enquiryId_fkey" FOREIGN KEY ("enquiryId") REFERENCES "enquiries"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "enquiry_notes" ADD CONSTRAINT "enquiry_notes_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "admin_users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "enquiry_status_history" ADD CONSTRAINT "enquiry_status_history_enquiryId_fkey" FOREIGN KEY ("enquiryId") REFERENCES "enquiries"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "enquiry_status_history" ADD CONSTRAINT "enquiry_status_history_changedById_fkey" FOREIGN KEY ("changedById") REFERENCES "admin_users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "enquiry_follow_ups" ADD CONSTRAINT "enquiry_follow_ups_enquiryId_fkey" FOREIGN KEY ("enquiryId") REFERENCES "enquiries"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "enquiry_follow_ups" ADD CONSTRAINT "enquiry_follow_ups_assignedToId_fkey" FOREIGN KEY ("assignedToId") REFERENCES "admin_users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "enquiry_follow_ups" ADD CONSTRAINT "enquiry_follow_ups_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "admin_users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product_translations" ADD CONSTRAINT "product_translations_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "category_translations" ADD CONSTRAINT "category_translations_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "categories"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "subcategory_translations" ADD CONSTRAINT "subcategory_translations_subcategoryId_fkey" FOREIGN KEY ("subcategoryId") REFERENCES "subcategories"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_translations" ADD CONSTRAINT "project_translations_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "specification_translations" ADD CONSTRAINT "specification_translations_specificationId_fkey" FOREIGN KEY ("specificationId") REFERENCES "product_specifications"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "admin_users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "content_revisions" ADD CONSTRAINT "content_revisions_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "admin_users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "content_revisions" ADD CONSTRAINT "content_revisions_restoredFromId_fkey" FOREIGN KEY ("restoredFromId") REFERENCES "content_revisions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;


-- ==========================================
-- SPI SECURITY CONFIGURATION
-- ==========================================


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


COMMIT;