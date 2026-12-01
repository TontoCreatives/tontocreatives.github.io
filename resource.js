/* =========================================================
   TONTO CREATIVES — RESOURCE PAGE
   Loads one Learning Resource from Sanity
   ========================================================= */


/* =========================================================
   SANITY CONFIGURATION
   ========================================================= */

const SANITY_PROJECT_ID = "6mgp6u1k";

const SANITY_DATASET = "production";

const SANITY_API_VERSION = "v2025-05-01";

const SANITY_API_URL =
    `https://${SANITY_PROJECT_ID}.api.sanity.io/${SANITY_API_VERSION}/data/query/${SANITY_DATASET}`;


/* =========================================================
   DOM
   ========================================================= */

const page =
    document.getElementById("resource-page");


/* =========================================================
   HTML ESCAPE
   ========================================================= */

/* =========================================================
   VIDEO EMBED
   Turns a YouTube or Vimeo link into a safe player address.
   Anything else is ignored (no player is shown).
========================================================= */

function videoEmbedUrl(url) {

    try {

        const link =
            new URL(String(url || "").trim());

        const host =
            link.hostname.replace(/^www\./, "");

        let id = "";

        if (host === "youtu.be") {

            id = link.pathname.slice(1);

        } else if (
            host === "youtube.com" ||
            host === "m.youtube.com"
        ) {

            if (link.pathname === "/watch") {

                id = link.searchParams.get("v") || "";

            } else if (
                link.pathname.startsWith("/embed/") ||
                link.pathname.startsWith("/shorts/") ||
                link.pathname.startsWith("/live/")
            ) {

                id = link.pathname.split("/")[2] || "";

            }

        }

        if (/^[\w-]{6,15}$/.test(id)) {

            return `https://www.youtube-nocookie.com/embed/${id}`;

        }

        if (host === "vimeo.com") {

            const match =
                link.pathname.match(/\/(\d+)/);

            if (match) {

                return `https://player.vimeo.com/video/${match[1]}`;

            }

        }

    } catch (error) {

        /* not a valid link */

    }

    return "";

}


function escapeHTML(value) {

    if (value === null || value === undefined) {
        return "";
    }

    return String(value)

        .replace(/&/g, "&amp;")

        .replace(/</g, "&lt;")

        .replace(/>/g, "&gt;")

        .replace(/"/g, "&quot;")

        .replace(/'/g, "&#039;");

}


/* =========================================================
   RESOURCE TYPE LABELS
   ========================================================= */

const RESOURCE_TYPE_LABELS = {

    exercise: "Exercise",

    tutorial: "Tutorial",

    notes: "Notes",

    practical: "Practical",

    worksheet: "Worksheet",

    video: "Video",

    download: "Download",

    assignment: "Assignment"

};


/* =========================================================
   LEVEL LABELS
   ========================================================= */

const LEVEL_LABELS = {

    beginner: "Beginner",

    intermediate: "Intermediate",

    advanced: "Advanced",

    mixed: "Mixed Levels"

};


/* =========================================================
   FORMAT RESOURCE TYPE
   ========================================================= */

function formatResourceType(type) {

    return (
        RESOURCE_TYPE_LABELS[type] ||
        type ||
        "Learning Resource"
    );

}


/* =========================================================
   FORMAT LEVEL
   ========================================================= */

function formatLevel(level) {

    return (
        LEVEL_LABELS[level] ||
        level ||
        ""
    );

}


/* =========================================================
   GET RESOURCE SLUG
   ========================================================= */

function getResourceSlug() {

    const params =
        new URLSearchParams(
            window.location.search
        );

    return params.get("slug");

}


/* =========================================================
   LOAD RESOURCE
   ========================================================= */

async function loadResource() {

    const slug =
        getResourceSlug();


    if (!slug) {

        renderNotFound(
            "No resource was specified."
        );

        return;

    }


    const query = `

        *[
            _type == "resource" &&
            published == true &&
            slug.current == $slug
        ][0]

        {

            _id,

            title,

            "slug": slug.current,

            resourceType,

            shortDescription,

            description,

            difficulty,

            topics,

            "image": coverImage.asset->url,

            "fileUrl": file.asset->url,

            videoUrl,

            featured,

            published,

            order,

            seoTitle,

            seoDescription,

            "teachingArea": teachingArea->{

                _id,

                title,

                "slug": slug.current,

                category,

                level

            }

        }

    `;


    const apiUrl =
        `${SANITY_API_URL}?query=${encodeURIComponent(query)}&${
            encodeURIComponent("$slug")
        }=${encodeURIComponent(slug)}`;


    try {

        console.log(
            `Loading resource: ${slug}`
        );


        const response =
            await fetch(apiUrl);


        if (!response.ok) {

            throw new Error(
                `Sanity request failed: ${response.status}`
            );

        }


        const data =
            await response.json();


        const resource =
            data.result;


        if (!resource) {

            renderNotFound(
                "This resource could not be found."
            );

            return;

        }


        renderResource(
            resource
        );


    } catch (error) {

        console.error(
            "Unable to load resource:",
            error
        );


        renderError();

    }

}


/* =========================================================
   RENDER RESOURCE
   ========================================================= */

function renderResource(resource) {

    const title =
        resource.title ||
        "Learning Resource";


    const type =
        formatResourceType(
            resource.resourceType
        );


    const description =
        resource.shortDescription ||
        "Practical learning material by Tonto Creatives.";


    const difficulty =
        formatLevel(
            resource.difficulty
        );


    const image =
        resource.image ||
        "";


    const topics =
        Array.isArray(resource.topics)
            ? resource.topics
            : [];


    const body =
        Array.isArray(resource.description)
            ? resource.description
            : [];


    const teachingArea =
        resource.teachingArea ||
        null;


    const fileUrl =
        resource.fileUrl ||
        "";


    const videoUrl =
        resource.videoUrl ||
        "";


    const videoEmbed =
        videoEmbedUrl(videoUrl);


    document.title =
        resource.seoTitle ||
        `${title} | Tonto Creatives`;


    const metaDescription =
        document.querySelector(
            'meta[name="description"]'
        );


    if (metaDescription) {

        metaDescription.setAttribute(
            "content",
            resource.seoDescription ||
            description
        );

    }


    page.innerHTML = `

        <!-- =====================================================
             HERO
             ===================================================== -->

        <section class="resource-hero">

            <div class="container">

                <div class="resource-hero-inner">


                    ${
                        teachingArea &&
                        teachingArea.slug
                            ? `

                                <a
                                    href="teaching-area.html?slug=${encodeURIComponent(
                                        teachingArea.slug
                                    )}"
                                    class="resource-back-link">

                                    ← Back to ${
                                        escapeHTML(
                                            teachingArea.title ||
                                            "Teaching Area"
                                        )
                                    }

                                </a>

                            `
                            : `

                                <a
                                    href="teaching.html"
                                    class="resource-back-link">

                                    ← Back to Teaching

                                </a>

                            `
                    }


                    <span
                        class="resource-type">

                        ${escapeHTML(type)}

                    </span>


                    <h1>

                        ${escapeHTML(title)}

                    </h1>


                    <p
                        class="resource-intro">

                        ${escapeHTML(description)}

                    </p>


                    <div
                        class="resource-meta">


                        ${
                            difficulty
                                ? `

                                    <span>

                                        ${escapeHTML(difficulty)}

                                    </span>

                                `
                                : ""
                        }


                        ${
                            resource.featured
                                ? `

                                    <span>

                                        Featured Resource

                                    </span>

                                `
                                : ""
                        }


                        ${
                            teachingArea &&
                            teachingArea.title
                                ? `

                                    <span>

                                        ${escapeHTML(
                                            teachingArea.title
                                        )}

                                    </span>

                                `
                                : ""
                        }


                    </div>


                    ${
                        image
                            ? `

                                <div
                                    class="resource-cover">

                                    <img
                                        src="${escapeHTML(image)}"
                                        alt="${escapeHTML(title)}"
                                        loading="eager">

                                </div>

                            `
                            : ""
                    }


                </div>

            </div>

        </section>


        <!-- =====================================================
             CONTENT
             ===================================================== -->

        <section class="resource-content">

            <div class="container">

                <div class="resource-layout">


                    <!-- =================================================
                         MAIN
                         ================================================= -->

                    <div class="resource-main">


                        ${
                            videoEmbed
                                ? `
                                    <div class="video-frame">
                                        <iframe
                                            src="${escapeHTML(videoEmbed)}"
                                            title="${escapeHTML(title)}"
                                            loading="lazy"
                                            allow="accelerometer; encrypted-media; picture-in-picture; fullscreen"
                                            allowfullscreen
                                            referrerpolicy="strict-origin-when-cross-origin">
                                        </iframe>
                                    </div>
                                `
                                : ""
                        }
                        <section>

                            <h2>
                                Resource Content
                            </h2>


                            <div
                                class="resource-description">

                                ${
                                    body.length
                                        ? renderPortableText(body)
                                        : `

                                            <p>

                                                ${escapeHTML(
                                                    description
                                                )}

                                            </p>

                                        `
                                }

                            </div>

                        </section>


                        ${
                            topics.length
                                ? `

                                    <section
                                        class="resource-topics">

                                        <h2>
                                            Topics
                                        </h2>


                                        <div
                                            class="resource-topic-list">

                                            ${topics
                                                .map(topic => `

                                                    <span>

                                                        ${escapeHTML(
                                                            topic
                                                        )}

                                                    </span>

                                                `)
                                                .join("")}

                                        </div>

                                    </section>

                                `
                                : ""
                        }


                    </div>


                    <!-- =================================================
                         SIDEBAR
                         ================================================= -->

                    <aside
                        class="resource-sidebar">


                        ${
                            teachingArea
                                ? `

                                    <div
                                        class="resource-sidebar-card">

                                        <h3>
                                            Teaching Area
                                        </h3>

                                        <p>

                                            ${escapeHTML(
                                                teachingArea.title ||
                                                "Teaching Area"
                                            )}

                                        </p>


                                        ${
                                            teachingArea.slug
                                                ? `

                                                    <div
                                                        class="resource-actions">

                                                        <a
                                                            href="teaching-area.html?slug=${encodeURIComponent(
                                                                teachingArea.slug
                                                            )}"
                                                            class="resource-action">

                                                            View Teaching Area →

                                                        </a>

                                                    </div>

                                                `
                                                : ""
                                        }

                                    </div>

                                `
                                : ""
                        }


                        <div
                            class="resource-sidebar-card">

                            <h3>
                                Resource Type
                            </h3>

                            <p>

                                ${escapeHTML(type)}

                            </p>

                        </div>


                        ${
                            difficulty
                                ? `

                                    <div
                                        class="resource-sidebar-card">

                                        <h3>
                                            Difficulty
                                        </h3>

                                        <p>

                                            ${escapeHTML(
                                                difficulty
                                            )}

                                        </p>

                                    </div>

                                `
                                : ""
                        }


                        ${
                            fileUrl || videoUrl
                                ? `

                                    <div
                                        class="resource-sidebar-card">

                                        <h3>
                                            Access Resource
                                        </h3>


                                        <div
                                            class="resource-actions">


                                            ${
                                                fileUrl
                                                    ? `

                                                        <a
                                                            href="${escapeHTML(fileUrl)}"
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            class="resource-action">

                                                            Download Resource

                                                        </a>

                                                    `
                                                    : ""
                                            }


                                            ${
                                                videoUrl
                                                    ? `

                                                        <a
                                                            href="${escapeHTML(videoUrl)}"
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            class="resource-action">

                                                            Watch Video

                                                        </a>

                                                    `
                                                    : ""
                                            }


                                        </div>

                                    </div>

                                `
                                : ""
                        }


                    </aside>


                </div>

            </div>

        </section>

    `;

}


/* =========================================================
   BASIC PORTABLE TEXT RENDERER
   ========================================================= */

function renderPortableText(blocks) {

    return blocks

        .map(block => {

            if (
                !block ||
                block._type !== "block"
            ) {

                return "";

            }


            const children =
                Array.isArray(block.children)
                    ? block.children
                    : [];


            const text =
                children
                    .map(child =>
                        child.text || ""
                    )
                    .join("");


            if (!text.trim()) {

                return "";

            }


            let tag = "p";


            if (block.style === "h2") {

                tag = "h2";

            }

            else if (block.style === "h3") {

                tag = "h3";

            }

            else if (block.style === "blockquote") {

                tag = "blockquote";

            }


            return `

                <${tag}>

                    ${escapeHTML(text)}

                </${tag}>

            `;

        })

        .join("");

}


/* =========================================================
   NOT FOUND
   ========================================================= */

function renderNotFound(message) {

    page.innerHTML = `

        <section class="resource-not-found">

            <div class="container">

                <h1>
                    Resource Not Found
                </h1>

                <p>
                    ${escapeHTML(message)}
                </p>

                <p>

                    <a href="teaching.html">

                        ← Back to Teaching

                    </a>

                </p>

            </div>

        </section>

    `;

}


/* =========================================================
   ERROR
   ========================================================= */

function renderError() {

    page.innerHTML = `

        <section class="resource-error">

            <div class="container">

                <h1>
                    Something went wrong
                </h1>

                <p>

                    We couldn't load this resource
                    right now.

                </p>

                <p>

                    <a href="teaching.html">

                        ← Back to Teaching

                    </a>

                </p>

            </div>

        </section>

    `;

}


/* =========================================================
   START
   ========================================================= */

document.addEventListener(
    "DOMContentLoaded",
    () => {

        loadResource();

    }
);