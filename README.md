# One More Admin

Astro builds the archive, articles, tags, RSS feed and sitemap for blog.eriknicolasgomez.com.
Keep existing Markdown filenames in `_posts/` stable. They determine article URLs and comment identifiers.
Place downloadable files and images in `public/` using their published paths.

## Local development

Use the Node version in `.nvmrc`, then run `npm ci` and `npm run dev`.
Run `npm run build` and `npm run preview` to check the static output in `dist/`.

## Publishing

For the initial migration, set the GitHub Pages source to **GitHub Actions**
and confirm the custom domain matches `public/CNAME`.
Pull requests targeting main run the build. Pushes to main and manual workflow runs
on main deploy the built site.
