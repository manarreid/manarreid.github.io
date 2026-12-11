import { defineAstroPaperConfig } from "./src/types/config";

export default defineAstroPaperConfig({
  site: {
    url: "https://manarreid.github.io/",
    title: "Manar Eid",
    description: "Notes on networking, operating systems and security, written while I learn.",
    author: "Manar Eid",
    profile: "https://github.com/manarreid",
    lang: "en",
    timezone: "Africa/Cairo",
    dir: "ltr",
  },
  posts: {
    perPage: 4,
    perIndex: 4,
  },
  features: {
    lightAndDarkMode: true,
    dynamicOgImage: true,
    showArchives: true,
    showBackButton: true,
    editPost: {
      enabled: false,
    },
    search: "pagefind",
    toc: true,
  },
  socials: [
    { name: "github",   url: "https://github.com/manarreid" },
  { name: "linkedin", url: "https://www.linkedin.com/in/manarr-eid/" },
  { name: "x",        url: "https://x.com/manarrxeid" },
  ],
  shareLinks: [
    { name: "whatsapp", url: "https://wa.me/?text=" },
    { name: "facebook", url: "https://www.facebook.com/sharer.php?u=" },
    { name: "x",        url: "https://x.com/intent/post?url=" },
    { name: "telegram", url: "https://t.me/share/url?url=" },
    { name: "mail",     url: "mailto:?subject=See%20this%20post&body=" },
  ],
});
