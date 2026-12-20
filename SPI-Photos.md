# SPI V3.1 • Product and project galleries

Apply over V3. Stop admin, client and server. Back up any custom changes. The supplied PowerShell script prepares a dated backup of the files it replaces. You can also merge the extracted admin, client and server folders manually at the existing project root. Apply all three together. No database migration, new dependency or reseeding is required.

Start the backend first, then the admin and public client with npm run dev in each folder.

## Add photos
Open Inventory > Products or Website > Projects and edit the record. Select five images at once or add them one at a time. If you have an existing cover, add four more for five total. Use Add from published media to reuse images. Move photos with arrows or drag, choose Make cover and optionally enter captions. The first image is always the cover. Save and wait for confirmation. Reopen to verify the count. Set status to PUBLISHED for the public site. Publication makes the selected images public. Removing a photo unlinks it from this record only. It does not revoke a previously public file. Keep originals on your computer.

## Check the public page
Refresh the public site, open the item details and use thumbnails, arrows or swipes. Enlarge the main photo to enter full screen. Click the enlarged photo again to zoom. Escape closes the viewer. Products use a square frame, projects use landscape. The catalogue cards still show a single cover by design.

The update uses the existing ProductMedia and ProjectMedia tables. Existing links are included when editing. Previously overwritten files cannot be restored automatically. Add them from published media or reselect the originals. On a failed save, check for private drafts or published media before uploading again. Storage publication precedes the database transaction.

## Troubleshooting
If a save fails, record the HTTP status and error message for the POST to /api/v1/admin/workspace/Product or /Project. If the saved count is correct but the detail page shows one photo, check the images array in the GET response at /api/v1/public/products/CATEGORY-SLUG/PRODUCT-SLUG or /api/v1/public/projects/PROJECT-SLUG. Never share authorization headers, cookies or .env values. Check storage visibility and database read/write policies for the two media link tables. Do not disable row security.
