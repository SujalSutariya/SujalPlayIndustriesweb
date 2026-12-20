# SPI 2 • Admin and website update

For the project with the previous Admin, Public and Homepage Fix updates. No migration, storage reset or seed. Keep the current database, original SQL files and .env files. No translation changes.

## Windows installation

Stop the three dev servers. Save SPI-V2-Update.zip in Downloads. Review any local edits before copying. The ZIP includes a PowerShell installer which copies only listed files and saves previous versions in a dated backup next to your project. It will not install packages or start any services. You can also back up manually and copy the three folders into your existing project.

    Set-Location A:\SujalPlayIndustriesweb
    $stage = Join-Path $env:TEMP ("SPI-" + [guid]::NewGuid())
    Expand-Archive -LiteralPath "$env:USERPROFILE\Downloads\SPI-V2-Update.zip" -DestinationPath $stage
    & "$stage\Install-SPI.ps1" -ProjectRoot (Get-Location).Path
    Set-Location admin
    npm install
    npm run build
    npm run dev

In separate terminals in the same project run npm run dev from server, then npm run build and npm run dev from client. Node 24 is expected by the server. Only admin adds a dependency, read-excel-file. There is no need to recreate the database. To undo, copy the backed-up folders over the project and reinstall admin dependencies. This does not undo edits made in the database.

## Inventory

Open Inventory > Products > New Product. Choose up to 13 photos, choose or create the subcategory under a published category, correct the inferred name/code, add specifications, then save. The first photo is the cover. The code and name are guesses from filenames such as SPSL - 06, FRP Wave Slide.png. Change the code and slug for duplicates. Duplicating copies the cover reference and specifications but not extra gallery links. Use Product Media to remove existing links. New photos can be reordered before saving. The preview is a details summary, not a public preview URL. Draft recovery covers named new-product text and specifications in this tab. Select files again after a refresh. Inventory here manages the catalogue, not warehouse quantities.

Use Import Excel to download the template, remove the sample row, and enter exact category names. Choose .xlsx and the matching photos. A blank image column matches a filename equal to the code, ignoring extension and case. Validate first. Only Ready rows import, sequentially as drafts with one watermarked cover each. Limit 50 rows, 2 MB workbook. Use a small test first and check the report for partial failures. Keep the tab open. Failed records can leave unused media drafts. Review before retrying. CSV export covers the visible page.

## Privacy and certificates

Under Website > Certifications use one entry per certificate. Enter ONLY a public name, issuer and non-sensitive summary. Publish and enable visibility. About Us displays published summaries. No files, verification codes, signatures or certificate numbers are needed. Keep original certificates in your own restricted offline or access-controlled storage. Never use general Media Library, Documents or public PDF upload for a private certificate. The site has no private certificate vault.

Direct image selection on the new editors prepares a WebP copy with a maximum long side of 1600 pixels. Check the SPI watermark option before saving. Original files stay on your device when using this path. The existing Media Library remains separate. Draft product photos are private. For content without its own draft status, e.g. section items, files can be published immediately on save. Publishing a record may publish its linked private media. Publication and database saves are separate operations. Check the library after a failed save. Previously public files stay public. Right-click and dragging are discouraged on HTML images. Anyone can still copy public images, including via screenshots.

## Website and sales

About us uses existing section keys hero, facilities, infrastructure, leadership and philosophy. Use section covers for the main images and section item media for individual facilities and infrastructure units. Introduction uses the facilities artwork. Refresh the public site after saving. Verify the published status, visibility and public image if an image is missing.

India presence includes 16 approximate city presets, plus manual click and drag. Enter the city and state for a manual location and place the pin. Moving a pin clears geographic coordinates, retaining only its map position. Review before publishing. Each new installation has an editable slug so the same city can be used more than once.

Testimonials require genuine publication permission. Choose a rating and confirm consent only when obtained. If saving fails, provide the reference, HTTP status and server error without passwords or tokens. Production grants and policies can differ from local tests.

Open an enquiry for its product lines, customer details, call, email, WhatsApp, print/PDF, internal notes and follow-up scheduling. Save assignment before scheduling. Follow-ups mark overdue items. No email notifications are sent automatically.

## Acceptance checks before deployment

1. Test one disposable product draft. Confirm that the public API omits it. Publish after checking the watermark, gallery, specification and price-free layout.
2. Confirm that a draft certificate summary is absent from About Us and a published visible summary appears without attachments. Never use private test data.
3. Test a permitted testimonial and an unconsented one. Verify the public response as well as the admin result.
4. Save a map location and check the marker on desktop and phone. Check all About Us image slots with real published media.
5. Submit an enquiry and verify its reference, items, note, assigned follow-up and CSV. Confirm a sales account cannot manage Inventory.
6. Test two Excel rows and check the matching photos before larger batches.
7. Local checks used isolated PostgreSQL with simulated authentication and storage, plus sample public API data. Live Supabase RLS, production deployment and a 50-row storage run remain unverified. The integration script in server/scripts requires an empty disposable local database only.

Deferred features include automatic multi-photo Excel matching, site-wide section drag ordering, full page draft preview, automatic notification delivery, storage metering, custom watermark placement, protection of previously public originals and multilingual work.
