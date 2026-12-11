# homelab-ngx.com

The website of [homelab-ngx](https://github.com/homelab-ngx/homelab-ngx):
the landing page and the docs at `/docs/`. Built with
[Astro](https://astro.build) and [Starlight](https://starlight.astro.build),
deployed to GitHub Pages by `.github/workflows/deploy.yml` on each push to
main.

```bash
npm ci
npm run dev      # http://localhost:4321
npm run build    # dist/, then scripts/check-dist.mjs
```

- `src/pages/index.astro` is the landing page.
- `src/content/docs/docs/` holds the docs, in Markdown. The sidebar is in
  `astro.config.mjs`.
- `public/` is copied as is. `public/core/` holds the Go vanity import pages
  for `homelab-ngx.com/core`, and `public/schema/` the published JSON
  Schemas. Their URLs must not change; the build fails if one is missing.
- `examples/minimal-stack/` is the stack shown in "Write your own stack".
  The build checks its manifest against `public/schema/stack-1.json`.
- The screenshots in `src/assets/screens/` come from the product repo's
  `docs/images/`, taken from the demo with `make screenshots`.
