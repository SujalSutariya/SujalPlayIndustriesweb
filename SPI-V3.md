# SPI V3 • Installation and launch checks

Use this patch on the V2 project with the subsequent data fix applied. Keep the original database, local environment files, storage and full repository. Stop the three dev servers and commit or back up local edits. The supplied installer copies selected files with a dated backup of replaced files. It cannot merge your later edits. It does not change credentials, send emails, migrate tables or install dependencies.

## PowerShell on your Windows computer

Download SPI-V3-Update.zip to Downloads. From the project root run

    Set-Location A:\SujalPlayIndustriesweb
    $stage = Join-Path $env:TEMP ("SPI3-" + [guid]::NewGuid())
    Expand-Archive -LiteralPath "$env:USERPROFILE\Downloads\SPI-V3-Update.zip" -DestinationPath $stage
    & "$stage\Install-SPI.ps1" -ProjectRoot (Get-Location).Path

If script execution is restricted, manually back up the project and merge the extracted admin, client and server folders into the existing root. No need to change the PowerShell execution policy. Use Node 24. Run npm install separately in server, admin and client. The server adds nodemailer, the client adds qrcode, and admin needs the V2 Excel package. Existing Prisma models are unchanged.

Terminal 1 in server

    npm install
    node scripts/test-mail.js
    npm run dev

Terminal 2 in admin

    npm install
    npm run build
    npm run dev

Terminal 3 in client

    npm install
    npm run build
    npm run dev

Local URLs are http://localhost:5173 for public, http://localhost:5174/dashboard for admin and http://localhost:4000 for API. For deployment set VITE_WEBSITE_URL in admin/.env to the HTTPS public site. Keep the existing VITE_API_BASE_URL and VITE_PUBLIC_API_URL settings. Set ADMIN_URL on the server to the admin origin. Never put SMTP credentials in a VITE variable.

## Business alerts and customer receipts

Direct submissions save first. Customers see an acknowledgement with the reference number even when mail is disabled. Direct enquiries with a valid customer email also receive a receipt once mail is enabled. External WhatsApp, email links and copied messages do not create website submissions. Alerts include customer contact details and the admin URL. The receipt contains no admin link or private contact information. The local mail test uses a loopback inbox with example.invalid addresses and does not require account credentials.

Add these settings to the existing server/.env privately. Leave disabled until all settings are ready. Use the mailbox provider's SMTP credential for the account. Do not share it in chat or commit the file.

    SPI_MAIL_ENABLED=false
    SPI_BUSINESS_EMAIL=sujalplayind@gmail.com
    SPI_SMTP_HOST=smtp.gmail.com
    SPI_SMTP_PORT=465
    SPI_SMTP_USER=sujalplayind@gmail.com
    SPI_SMTP_FROM=sujalplayind@gmail.com
    SPI_SMTP_PASSWORD=REPLACE_LOCALLY

Set SPI_MAIL_ENABLED=true, restart the server and submit one test using a second address you control. Check inbox, spam, dashboard and server logs. Mail attempts run asynchronously on the existing Express server. This requires a running server. No durable delivery queue, bounce tracking or automatic retry is included. If a provider rejects a message, the enquiry remains in the database. Avoid submitting the same enquiry again to retry an email.

## Dashboard and catalogue

- Expand the sidebar from the top left. The sun/moon switches themes and the transition honours reduced motion. The red card highlights the latest new enquiry. Click the bell for new requests and due follow-ups. Data refreshes approximately every 30 seconds while the admin tab is visible. Read state and theme are local to this browser. The bell uses up to 30 recent enquiries and 20 due tasks. It does not provide closed-browser push alerts.
- Open Enquiries > Board view. Drag a card or choose a stage. The board covers the selected page of results. Status changes are saved with the existing history and audit checks.
- Inventory > Products > Edit lets you select up to three accurate tags. The options are Best seller, New arrival, Popular, Recommended, Customisable and Made in India. Best seller is an editorial choice. The reserved invisible specification key spi_product_badges_v3 stores these labels. They are filtered out of customer-facing technical specifications. If your database role cannot write product specifications, check its existing permissions. No product table alteration is required.
- Select several photos in one selection. The first new photo becomes the cover. Review the existing gallery before saving. The editor allows 15 product or 30 project photos including the cover. Publication can expose private attachments. Only publish authorised copies.
- Share, WhatsApp, Copy link, QR code and print/PDF appear on product and project details. Use the final HTTPS domain when exporting print QR codes. A localhost link will not work for your customers.

## Analytics

Dashboard > Analytics is restricted to roles with enquiry viewing permission. Select 7, 30 or 90 days. Conversion means the percentage of enquiries created during that period whose current status is CONVERTED. Product demand counts requested units, not units sold. The overview conversion card is all-time. City and source reports use enquiry records, not inferred visitor locations.

Optional traffic counts are disabled by default. Review your privacy requirements before enabling. For your Supabase setup, review server/SPI-traffic.sql and run it as the database owner once. It assumes the existing roles anon, authenticated and spi_runtime. Adapt the runtime role if your DB differs. The table stores daily counts, event names and public paths. It has no visitor IDs. Then set SPI_TRAFFIC=true in server/.env and VITE_SPI_TRAFFIC=true in client/.env. Restart and rebuild where applicable. Counts include route views, WhatsApp clicks, catalogue download clicks and share actions. Clicks do not confirm download or delivery. Refreshes may be counted repeatedly. These are not unique visitors. No GA or third-party tracking service is involved. The client skips traffic events when browser DNT or GPC is enabled. Disable both flags to stop tracking.

## Checks and limitations

Verify live mail, real uploads, production database permissions and QR destinations before launch. The included screenshots use sample records. Tests used local PostgreSQL, a local SMTP sink, simulated authentication and media storage, and public API fixtures. No changes were deployed. The optional test-workspace script writes sample records and requires an empty disposable local test database. Do not run it against your application database.

This update does not include closed-browser push notifications, automated WhatsApp messaging, a full customer calendar, product comparison, two-factor authentication or the deferred language rollout. The Windows backup installer was prepared on Linux. Restore replaced files from the backup and reinstall the prior dependencies if a rollback is needed. Back up the database separately before changing data.
