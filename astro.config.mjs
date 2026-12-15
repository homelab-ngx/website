// @ts-check
import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import sitemap from "@astrojs/sitemap";
import starlightLinksValidator from "starlight-links-validator";

export default defineConfig({
  site: "https://homelab-ngx.com",
  trailingSlash: "always",
  integrations: [
    sitemap({ filter: (page) => !new URL(page).pathname.startsWith("/docs2/") }),
    starlight({
      title: "homelab-ngx",
      description:
        "The home server OS built on bcachefs: an immutable Arch OS Image and services you declare in Nix.",
      logo: { src: "./public/favicon.svg" },
      favicon: "/favicon.svg",
      social: [
        { icon: "github", label: "GitHub", href: "https://github.com/homelab-ngx/homelab-ngx" },
      ],
      editLink: { baseUrl: "https://github.com/homelab-ngx/website/edit/main/" },
      customCss: [
        "@fontsource-variable/archivo",
        "@fontsource/jetbrains-mono/500.css",
        "./src/styles/theme.css",
      ],
      plugins: [starlightLinksValidator()],
      components: { Sidebar: "./src/components/TrialSidebar.astro", Search: "./src/components/TrialSearch.astro", SiteTitle: "./src/components/TrialTitle.astro" },
      sidebar: [
        {
          label: "Getting started",
          items: [
            { label: "Overview", slug: "docs" },
            { label: "Install", slug: "docs/install" },
          ],
        },
        {
          label: "Stacks",
          items: [
            { label: "Add a stack", slug: "docs/stacks/add" },
            { label: "Marketplace stacks", slug: "docs/stacks/catalogue" },
            { label: "Write your own stack", slug: "docs/stacks/write-your-own" },
          ],
        },
        { label: "Storage", slug: "docs/storage" },
        { label: "Backups", slug: "docs/backups" },
        { label: "Updates", slug: "docs/updates" },
        { label: "Reference", slug: "docs/reference" },
      ],
    }),
  ],
});
