/* =========================================================
   TONTO CREATIVES — SITE SETTINGS
   Reads the "Site Settings" document from Sanity and applies:
   logo, profile image, hero banner, availability badge and
   the clickable hero pills.

   Anything left empty in Sanity keeps the page's default, and
   if Sanity cannot be reached the site simply looks as it
   does in the HTML. Nothing here can break the page.
========================================================= */

(function () {

    "use strict";

    const PROJECT_ID = "6mgp6u1k";
    const DATASET = "production";
    const API_VERSION = "v2025-05-01";

    const CACHE_KEY = "tonto-site-settings-v1";

    const QUERY = `
        *[_type == "siteSettings"]
        | order(_updatedAt desc)[0] {
            "logo": logo.asset->url,
            "profileImage": profileImage.asset->url,
            profileAlt,
            "heroBanner": heroBanner.asset->url,
            availabilityOn,
            availabilityText,
            heroPills[] { label, url }
        }
    `;

    const API_URL =
        `https://${PROJECT_ID}.api.sanity.io/${API_VERSION}/data/query/${DATASET}` +
        `?query=${encodeURIComponent(QUERY)}`;


    /* ---------- helpers ---------- */

    function imageUrl(url, width) {

        if (!url) {
            return "";
        }

        if (!url.includes("cdn.sanity.io") || /\.svg(\?|$)/i.test(url)) {
            return url;
        }

        return `${url}${url.includes("?") ? "&" : "?"}w=${width}&auto=format&q=85`;

    }

    /* only normal links are allowed from the CMS */
    function safeUrl(value) {

        const url = String(value || "").trim();

        if (!url || /^(javascript|data|vbscript):/i.test(url)) {
            return "#";
        }

        return url;

    }

    function text(value) {

        return String(value == null ? "" : value);

    }


    /* ---------- apply ---------- */

    function applyLogo(settings) {

        if (!settings.logo) {
            return;
        }

        document
            .querySelectorAll(".logo, .nav-logo")
            .forEach(link => {

                const existing = link.querySelector(".logo-img");

                if (existing) {

                    existing.src = imageUrl(settings.logo, 480);

                    return;

                }

                const image = document.createElement("img");

                image.className = "logo-img";
                image.src = imageUrl(settings.logo, 480);
                image.alt = "Tonto Creatives";
                image.decoding = "async";

                /* if the logo ever fails, bring the text logo back */
                const original = link.innerHTML;

                image.addEventListener("error", () => {
                    link.innerHTML = original;
                }, { once: true });

                link.innerHTML = "";
                link.appendChild(image);

            });

    }

    function applyProfile(settings) {

        if (!settings.profileImage) {
            return;
        }

        document
            .querySelectorAll(".portrait-photo img")
            .forEach(image => {

                const fallback = image.getAttribute("src");

                image.addEventListener("error", () => {

                    if (fallback && image.getAttribute("src") !== fallback) {
                        image.src = fallback;
                    }

                }, { once: true });

                image.src = imageUrl(settings.profileImage, 900);

                if (settings.profileAlt) {
                    image.alt = settings.profileAlt;
                }

            });

    }

    function applyBanner(settings) {

        const banner = document.getElementById("hero-banner");

        if (!banner || !settings.heroBanner) {
            return;
        }

        const image = document.getElementById("hero-banner-img");

        if (!image) {
            return;
        }

        image.addEventListener("load", () => {

            banner.classList.add("has-image");

        }, { once: true });

        image.src = imageUrl(settings.heroBanner, 2400);

    }

    function applyAvailability(settings) {

        const badge = document.querySelector(".hero-status");

        if (!badge) {
            return;
        }

        if (settings.availabilityOn === false) {

            badge.hidden = true;

            return;

        }

        badge.hidden = false;

        const label = document.getElementById("hero-status-text");

        if (label && settings.availabilityText) {
            label.textContent = settings.availabilityText;
        }

    }

    function applyPills(settings) {

        const portrait = document.querySelector(".hero-portrait");

        const pills =
            Array.isArray(settings.heroPills)
                ? settings.heroPills.filter(pill => pill && pill.label)
                : [];

        if (!portrait || pills.length === 0) {
            return;
        }

        portrait
            .querySelectorAll(".hero-chip")
            .forEach(chip => chip.remove());

        const positions = [
            "chip-design",
            "chip-ict",
            "chip-teach",
            "chip-extra"
        ];

        pills.slice(0, 4).forEach((pill, index) => {

            const link = document.createElement("a");

            link.className = `hero-chip ${positions[index]}`;
            link.href = safeUrl(pill.url);

            const dot = document.createElement("i");

            link.appendChild(dot);
            link.appendChild(document.createTextNode(` ${text(pill.label)}`));

            if (/^https?:/i.test(link.href) && link.origin !== location.origin) {

                link.target = "_blank";
                link.rel = "noopener noreferrer";

            }

            portrait.appendChild(link);

        });

    }

    function apply(settings) {

        if (!settings || typeof settings !== "object") {
            return;
        }

        applyLogo(settings);
        applyProfile(settings);
        applyBanner(settings);
        applyAvailability(settings);
        applyPills(settings);

    }


    /* ---------- cache (so repeat visits do not flicker) ---------- */

    function readCache() {

        try {

            const raw = localStorage.getItem(CACHE_KEY);

            if (!raw) {
                return null;
            }

            const saved = JSON.parse(raw);

            return saved && saved.data ? saved : null;

        } catch (error) {

            return null;

        }

    }

    function writeCache(data) {

        try {

            localStorage.setItem(
                CACHE_KEY,
                JSON.stringify({ time: Date.now(), data })
            );

        } catch (error) {

            /* storage can be blocked, that is fine */

        }

    }


    /* ---------- start ---------- */

    async function start() {

        const cached = readCache();

        if (cached) {
            apply(cached.data);
        }

        try {

            const response = await fetch(API_URL);

            if (!response.ok) {
                return;
            }

            const json = await response.json();

            if (json.result) {

                writeCache(json.result);

                /* only re-apply if it changed since the cached copy */
                if (!cached || JSON.stringify(cached.data) !== JSON.stringify(json.result)) {
                    apply(json.result);
                }

            }

        } catch (error) {

            console.warn("Site settings unavailable:", error);

        }

    }

    if (document.readyState === "loading") {

        document.addEventListener("DOMContentLoaded", start);

    } else {

        start();

    }

})();
