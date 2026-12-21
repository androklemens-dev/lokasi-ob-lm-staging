# Lokasi OB LM Staging — Bundle

Folder ini berisi:
1. `apps-script/Code.gs` & `apps-script/Index.html` — Backend JSON API (`?format=json`), generator QR sheet, dan tampilan Web App Apps Script.
2. `vercel-nextjs/` — Project Next.js App Router siap di-deploy ke Vercel.

## Deploy ke Vercel
1. Upload isi folder `vercel-nextjs/` ke repository GitHub/GitLab.
2. Import di Vercel.
3. Tambahkan Environment Variable `APPS_SCRIPT_JSON_URL` berisi URL Web App Apps Script berakhiran `?format=json`.
4. Klik Deploy.
