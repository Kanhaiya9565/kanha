# FWG Register Guide

Next.js App Router website with a responsive registration image, sky-blue blog, MongoDB-backed posts and images, and a rich text editor.

## Local development

```powershell
npm install
npm run dev
```

Open http://localhost:3000 and http://localhost:3000/editor. The editor is protected by a login (see below). It lists all posts with search and Published/Draft filters, and lets you add, edit and delete posts with formatting, image uploads, previews, drafts and publishing.

## MongoDB

Set these values in `.env.local` for local development.

```env
MONGODB_URI=mongodb+srv://username:password@cluster.example.mongodb.net/
MONGODB_DB=fwg_blog
ADMIN_USERNAME=admin
ADMIN_PASSWORD=change-this-password
AUTH_SECRET=optional-long-random-string
```

## Editor login

`/editor` asks for a username and password, which are checked against `ADMIN_USERNAME` and `ADMIN_PASSWORD`. If either is missing, nobody can log in. A successful login sets a signed, httpOnly cookie valid for 7 days; changing the password (or `AUTH_SECRET`) logs out every session. Every save, delete and image upload is checked on the server too.

The app uses the `posts` and `images` collections in the selected database. Keep the connection URI in environment variables.

## Vercel

Add `MONGODB_URI`, `MONGODB_DB`, `ADMIN_USERNAME`, `ADMIN_PASSWORD` (and optionally `AUTH_SECRET`) to the project's environment variables. Set `siteUrl` in `site.json` to the public website origin for canonical URLs and the sitemap.

```powershell
npm run build
npm start
```

The public blog reads from MongoDB. The editor at `/editor` works locally and on Vercel behind the login. Using the same database locally and on Vercel makes published posts available on the hosted blog without rebuilding.

## SEO

Articles include individual URLs, metadata, Open Graph fields and BlogPosting structured data. The app provides `/sitemap.xml` and `/robots.txt`.
