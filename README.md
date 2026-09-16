# Monsoni

The website for [monsoni.net](https://monsoni.net). Built with [Eleventy](https://www.11ty.dev) (Nunjucks templates) and SASS, deployed on Netlify. Originally based on the [CodeStitch Intermediate Website Kit](https://github.com/CodeStitchOfficial/Intermediate-Website-Kit-SASS).

## Commands

```bash
npm install      # install dependencies
npm start        # dev server at http://localhost:8080 (+ local Decap CMS server)
npm run build    # production build to public/
npm run preview  # production build, served locally
```

Edit files in `src/`, never in `public/` (it is regenerated on every build).

## Structure

```
src/
  _data/client.js        # brand name, email, domain (used by metadata, schema, sitemap)
  _includes/
    layouts/             # base.html (every page), post.html (blog posts)
    sections/            # header, footer, shared CTA
    components/          # schema and featured-posts partials
  content/pages/         # site pages; content/blog/ holds Decap-managed posts
  assets/
    sass/                # root.scss (theme variables + globals), one file per page
    js/                  # dark.js (theme toggle), nav.js
    images/, svgs/, fonts/, favicons/
  admin/                 # Decap CMS
  config/                # Eleventy plugins, SASS/JS processors, date filters
  index.html, robots.html, sitemap.html, _redirects
.eleventy.js             # Eleventy config
netlify.toml             # Netlify build settings and plugins
```

- **Styles:** SASS in `src/assets/sass/` is compiled, autoprefixed and minified into `public/assets/css/`. Each page loads its own stylesheet from its `head` block.
- **Scripts:** every file in `src/assets/js/` is bundled by esbuild into `public/assets/js/`.
- **Images:** use the `{% getUrl %}` shortcode from the Sharp images plugin to resize and convert images at build time.
- **Navigation:** header and footer links are written by hand in `sections/header.html` and `sections/footer.html`; add new pages there.
- **Theme:** dark/light mode is a `body.dark-mode` class toggled by `dark.js`; colours come from CSS variables in `root.scss`.

## Contact form

The contact form at `/contact/` is handled by [Netlify Forms](https://docs.netlify.com/forms/setup/). There is no backend, database, or API key.

- The `<form>` has `name="contact"`, `data-netlify="true"` and `netlify-honeypot="bot-field"`.
- A hidden `form-name` input must match the form's `name`. Keep it and the hidden `bot-field` honeypot.
- A small inline script posts the form to `/` and shows a success or error message without leaving the page. Without JavaScript, the form still submits and Netlify shows its own success page.
- Fields can be added, renamed or removed freely; Netlify picks up the changes on the next deploy.

**Netlify setup (once):**

1. In the Netlify site, go to **Forms** and enable form detection.
2. Redeploy, so Netlify can find the form in the built HTML.
3. Send a test enquiry on the live site and check it appears under **Forms → contact**.

Email notifications need a paid Netlify plan, so check **Forms → contact** for new enquiries.

On `localhost` the dev server accepts the POST, so the success message appears even though nothing is stored. Test real submissions on a deploy preview or the live site.

## Deployment

Netlify builds from `netlify.toml` (`npm run build`, publishing `public/`), with the Lighthouse and cache plugins. Pushing to the connected branch triggers a deploy.

## Blog CMS (Decap)

The blog is set up for [Decap CMS](https://decapcms.org/) at `/admin/`, with posts stored as markdown in `src/content/blog/`. Locally, `npm start` runs the Decap server so `/admin/` works without authentication.

For production, authentication uses [DecapBridge](https://decapbridge.com/):

1. Create a site in the DecapBridge dashboard, giving it the GitHub repo, a fine-grained GitHub token with read/write access to **Contents** and **Pull requests** for this repo only, and the deployed `/admin/` URL.
2. Replace the `backend` block in `src/admin/config.yml` with the snippet DecapBridge provides.
3. Push, then log in at `/admin/` with your DecapBridge credentials.
