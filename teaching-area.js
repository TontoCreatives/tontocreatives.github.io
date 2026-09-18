/* =========================================================
   TONTO CREATIVES — TEACHING AREA PAGE
   Loads one Teaching document from Sanity
   + Loads Courses
   + Loads Resources belonging to that Teaching Area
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
    document.getElementById("teaching-area-page");


/* =========================================================
   HTML ESCAPE
   ========================================================= */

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
   CATEGORY LABELS
   ========================================================= */

const TEACHING_CATEGORY_LABELS = {

    "office-productivity":
        "Microsoft Office & Productivity",

    "web-development":
        "Web Development",

    "ict-systems":
        "ICT & Systems",

    "graphic-design":
        "Graphic Design",

    "digital-literacy":
        "Digital Literacy",

    "accounting-software":
        "Accounting Software",

    "other":
        "Other"

};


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
   CATEGORY FORMATTER
   ========================================================= */

function formatTeachingCategory(category) {

    return (
        TEACHING_CATEGORY_LABELS[category] ||
        "Teaching"
    );

}


/* =========================================================
   LEVEL FORMATTER
   ========================================================= */

function formatTeachingLevel(level) {

    const labels = {

        beginner: "Beginner",

        intermediate: "Intermediate",

        advanced: "Advanced",

        mixed: "Mixed Levels"

    };

    return labels[level] || level || "";

}


/* =========================================================
   RESOURCE TYPE FORMATTER
   ========================================================= */

function formatResourceType(type) {

    return (
        RESOURCE_TYPE_LABELS[type] ||
        type ||
        "Resource"
    );

}


/* =========================================================
   GET SLUG FROM URL
   ========================================================= */

function getTeachingSlug() {

    const params =
        new URLSearchParams(
            window.location.search
        );

    return params.get("slug");

}


/* =========================================================
   LOAD TEACHING AREA
   ========================================================= */

async function loadTeachingArea() {

    const slug =
        getTeachingSlug();


    if (!slug) {

        renderNotFound(
            "No teaching area was specified."
        );

        return;

    }


    const query = `

        *[
            _type == "teaching" &&
            published == true &&
            slug.current == $slug
        ][0]

        {

            _id,

            title,

            "slug": slug.current,

            category,

            shortDescription,

            description,

            level,

            topics,

            "image": coverImage.asset->url,

            featured,

            published,

            order,


            /* =================================================
               COURSES
               ================================================= */

            "courses": *[
                _type == "course" &&
                published == true &&
                references(^._id)
            ]
            | order(coalesce(order, 999) asc, title asc)
            {

                _id,

                title,

                "slug": slug.current,

                shortDescription,

                level,

                duration,

                topics,

                "image": coverImage.asset->url,

                featured,

                published,

                order

            },


            /* =================================================
               RESOURCES
               ================================================= */

            "resources": *[
                _type == "resource" &&
                published == true &&
                references(^._id)
            ]
            | order(coalesce(order, 999) asc, title asc)
            {

                _id,

                title,

                "slug": slug.current,

                resourceType,

                shortDescription,

                difficulty,

                topics,

                "image": coverImage.asset->url,

                "fileUrl": file.asset->url,

                videoUrl,

                featured,

                published,

                order

            }

        }

    `;


    const apiUrl =
        `${SANITY_API_URL}?query=${encodeURIComponent(query)}&${
            encodeURIComponent("$slug")
        }=${encodeURIComponent(slug)}`;


    try {

        console.log(
            `Loading teaching area: ${slug}`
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


        const teachingArea =
            data.result;


        if (!teachingArea) {

            renderNotFound(
                "This teaching area could not be found."
            );

            return;

        }


        renderTeachingArea(
            teachingArea
        );


    } catch (error) {

        console.error(
            "Unable to load teaching area:",
            error
        );


        renderError();

    }

}


/* =========================================================
   RENDER TEACHING AREA
   ========================================================= */

function renderTeachingArea(area) {

    const title =
        area.title ||
        "Teaching Area";


    const category =
        formatTeachingCategory(
            area.category
        );


    const description =
        area.shortDescription ||
        "Practical learning resources by Tonto Creatives.";


    const level =
        formatTeachingLevel(
            area.level
        );


    const topics =
        Array.isArray(area.topics)
            ? area.topics
            : [];


    const image =
        area.image ||
        "";


    const body =
        Array.isArray(area.description)
            ? area.description
            : [];


    const courses =
        Array.isArray(area.courses)
            ? area.courses
            : [];


    const resources =
        Array.isArray(area.resources)
            ? area.resources
            : [];


    document.title =
        `${title} | Tonto Creatives`;


    const metaDescription =
        document.querySelector(
            'meta[name="description"]'
        );


    if (metaDescription) {

        metaDescription.setAttribute(
            "content",
            description
        );

    }


    page.innerHTML = `

        <!-- =====================================================
             HERO
             ===================================================== -->

        <section class="teaching-area-hero">

            <div class="container">

                <div class="teaching-area-hero-inner">

                    <a
                        href="teaching.html"
                        class="teaching-back-link">

                        ← Back to Teaching

                    </a>


                    <span
                        class="teaching-area-category">

                        ${escapeHTML(category)}

                    </span>


                    <h1>

                        ${escapeHTML(title)}

                    </h1>


                    <p
                        class="teaching-area-intro">

                        ${escapeHTML(description)}

                    </p>


                    <div
                        class="teaching-area-meta">


                        ${
                            level
                                ? `

                                    <span>

                                        ${escapeHTML(level)}

                                    </span>

                                `
                                : ""
                        }


                        ${
                            courses.length
                                ? `

                                    <span>

                                        ${courses.length}
                                        ${
                                            courses.length === 1
                                                ? " Course"
                                                : " Courses"
                                        }

                                    </span>

                                `
                                : ""
                        }


                        ${
                            resources.length
                                ? `

                                    <span>

                                        ${resources.length}
                                        ${
                                            resources.length === 1
                                                ? " Resource"
                                                : " Resources"
                                        }

                                    </span>

                                `
                                : ""
                        }


                        ${
                            area.featured
                                ? `

                                    <span>

                                        Featured Area

                                    </span>

                                `
                                : ""
                        }


                    </div>


                    ${
                        image
                            ? `

                                <div
                                    class="teaching-area-cover">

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

        <section
            class="teaching-area-content">

            <div class="container">

                <div
                    class="teaching-area-layout">


                    <div
                        class="teaching-area-main">


                        <!-- ABOUT -->

                        ${
                            body.length
                                ? `

                                    <section>

                                        <h2>
                                            About This Area
                                        </h2>

                                        <div
                                            class="teaching-area-description">

                                            ${renderPortableText(body)}

                                        </div>

                                    </section>

                                `
                                : `

                                    <section>

                                        <h2>
                                            About This Area
                                        </h2>

                                        <div
                                            class="teaching-area-description">

                                            <p>
                                                ${escapeHTML(description)}
                                            </p>

                                        </div>

                                    </section>

                                `
                        }


                        <!-- TOPICS -->

                        ${
                            topics.length
                                ? `

                                    <section
                                        class="teaching-area-topics">

                                        <h2>
                                            What You'll Learn
                                        </h2>


                                        <div
                                            class="topic-list">

                                            ${topics
                                                .map(topic => `

                                                    <div
                                                        class="topic-item">

                                                        ${escapeHTML(topic)}

                                                    </div>

                                                `)
                                                .join("")}

                                        </div>

                                    </section>

                                `
                                : ""
                        }


                        <!-- =================================================
                             COURSES
                             ================================================= -->

                        <section
                            class="teaching-courses">


                            <div
                                class="teaching-courses-heading">

                                <div>

                                    <span
                                        class="teaching-courses-label">

                                        LEARNING PATHS

                                    </span>


                                    <h2>

                                        Courses & Learning Paths

                                    </h2>

                                </div>


                                ${
                                    courses.length
                                        ? `

                                            <span
                                                class="teaching-course-count">

                                                ${courses.length}
                                                ${
                                                    courses.length === 1
                                                        ? " course"
                                                        : " courses"
                                                }

                                            </span>

                                        `
                                        : ""
                                }

                            </div>


                            ${
                                courses.length
                                    ? `

                                        <div
                                            class="teaching-course-grid">

                                            ${courses
                                                .map(
                                                    course =>
                                                        renderCourseCard(
                                                            course
                                                        )
                                                )
                                                .join("")}

                                        </div>

                                    `
                                    : `

                                        <div
                                            class="teaching-courses-empty">

                                            <h3>

                                                Courses are coming soon

                                            </h3>


                                            <p>

                                                Structured learning
                                                paths for this teaching
                                                area will appear here.

                                            </p>

                                        </div>

                                    `
                            }


                        </section>


                        <!-- =================================================
                             RESOURCES
                             ================================================= -->

                        <section
                            class="teaching-resources">

                            <div
                                class="teaching-resources-heading">

                                <div>

                                    <span
                                        class="teaching-resources-label">

                                        LEARNING MATERIALS

                                    </span>

                                    <h2>
                                        Learning Resources
                                    </h2>

                                </div>


                                ${
                                    resources.length
                                        ? `

                                            <span
                                                class="teaching-resource-count">

                                                ${resources.length}
                                                ${
                                                    resources.length === 1
                                                        ? "resource"
                                                        : "resources"
                                                }

                                            </span>

                                        `
                                        : ""
                                }

                            </div>


                            ${
                                resources.length
                                    ? `

                                        <div
                                            class="teaching-resource-grid">

                                            ${resources
                                                .map(
                                                    resource =>
                                                        renderResourceCard(
                                                            resource
                                                        )
                                                )
                                                .join("")}

                                        </div>

                                    `
                                    : `

                                        <div
                                            class="teaching-resources-empty">

                                            <h3>

                                                Resources are coming soon

                                            </h3>

                                            <p>

                                                Practical exercises,
                                                notes, tutorials and
                                                downloadable resources
                                                for this teaching area
                                                will appear here.

                                            </p>

                                        </div>

                                    `
                            }

                        </section>


                    </div>


                    <!-- =================================================
                         SIDEBAR
                         ================================================= -->

                    <aside
                        class="teaching-area-sidebar">


                        <div
                            class="teaching-sidebar-card">

                            <h3>
                                Teaching Area
                            </h3>

                            <p>

                                ${escapeHTML(title)}

                            </p>

                        </div>


                        <div
                            class="teaching-sidebar-card">

                            <h3>
                                Level
                            </h3>

                            <p>

                                ${escapeHTML(
                                    level || "Mixed Levels"
                                )}

                            </p>

                        </div>


                        <div
                            class="teaching-sidebar-card">

                            <h3>
                                Category
                            </h3>

                            <p>

                                ${escapeHTML(category)}

                            </p>

                        </div>


                        ${
                            courses.length
                                ? `

                                    <div
                                        class="teaching-sidebar-card">

                                        <h3>
                                            Courses
                                        </h3>

                                        <p>

                                            ${courses.length}
                                            ${
                                                courses.length === 1
                                                    ? "learning path"
                                                    : "learning paths"
                                            }

                                        </p>

                                    </div>

                                `
                                : ""
                        }


                        ${
                            resources.length
                                ? `

                                    <div
                                        class="teaching-sidebar-card">

                                        <h3>
                                            Resources
                                        </h3>

                                        <p>

                                            ${resources.length}
                                            ${
                                                resources.length === 1
                                                    ? "learning resource"
                                                    : "learning resources"
                                            }

                                        </p>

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
   COURSE CARD
   ========================================================= */

function renderCourseCard(course) {

    const title =
        course.title ||
        "Course";


    const description =
        course.shortDescription ||
        "A practical learning path by Tonto Creatives.";


    const level =
        formatTeachingLevel(
            course.level
        );


    const duration =
        course.duration ||
        "";


    const image =
        course.image ||
        "";


    const slug =
        course.slug ||
        "";


    const topics =
        Array.isArray(course.topics)
            ? course.topics
            : [];


    return `

        <article
            class="teaching-course-card">


            ${
                image
                    ? `

                        <div
                            class="teaching-course-image">

                            <img
                                src="${escapeHTML(image)}"
                                alt="${escapeHTML(title)}"
                                loading="lazy">

                        </div>

                    `
                    : ""
            }


            <div
                class="teaching-course-content">


                <div
                    class="teaching-course-meta">


                    ${
                        level
                            ? `

                                <span>

                                    ${escapeHTML(level)}

                                </span>

                            `
                            : ""
                    }


                    ${
                        duration
                            ? `

                                <span>

                                    ${escapeHTML(duration)}

                                </span>

                            `
                            : ""
                    }


                </div>


                <h3>

                    ${escapeHTML(title)}

                </h3>


                <p>

                    ${escapeHTML(description)}

                </p>


                ${
                    topics.length
                        ? `

                            <div
                                class="teaching-course-topics">

                                ${topics
                                    .slice(0, 3)
                                    .map(topic => `

                                        <span>

                                            ${escapeHTML(topic)}

                                        </span>

                                    `)
                                    .join("")}

                            </div>

                        `
                        : ""
                }


                ${
                    slug
                        ? `

                            <a
                                href="course.html?slug=${encodeURIComponent(slug)}"
                                class="teaching-course-link">

                                View Course →

                            </a>

                        `
                        : ""
                }


            </div>

        </article>

    `;

}


/* =========================================================
   RESOURCE CARD
   ========================================================= */

function renderResourceCard(resource) {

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
        formatTeachingLevel(
            resource.difficulty
        );


    const image =
        resource.image ||
        "";


    const slug =
        resource.slug ||
        "";


    const topics =
        Array.isArray(resource.topics)
            ? resource.topics
            : [];


    return `

        <article
            class="teaching-resource-card">


            ${
                image
                    ? `

                        <div
                            class="teaching-resource-image">

                            <img
                                src="${escapeHTML(image)}"
                                alt="${escapeHTML(title)}"
                                loading="lazy">

                        </div>

                    `
                    : ""
            }


            <div
                class="teaching-resource-content">


                <div
                    class="teaching-resource-meta">


                    <span
                        class="teaching-resource-type">

                        ${escapeHTML(type)}

                    </span>


                    ${
                        difficulty
                            ? `

                                <span>

                                    ${escapeHTML(difficulty)}

                                </span>

                            `
                            : ""
                    }


                </div>


                <h3>

                    ${escapeHTML(title)}

                </h3>


                <p>

                    ${escapeHTML(description)}

                </p>


                ${
                    topics.length
                        ? `

                            <div
                                class="teaching-resource-topics">

                                ${topics
                                    .slice(0, 3)
                                    .map(topic => `

                                        <span>

                                            ${escapeHTML(topic)}

                                        </span>

                                    `)
                                    .join("")}

                            </div>

                        `
                        : ""
                }


                ${
                    slug
                        ? `

                            <a
                                href="resource.html?slug=${encodeURIComponent(slug)}"
                                class="teaching-resource-link">

                                Open Resource →

                            </a>

                        `
                        : ""
                }


            </div>

        </article>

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

        <section class="teaching-not-found">

            <div class="container">

                <h1>
                    Teaching Area Not Found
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

        <section class="teaching-error">

            <div class="container">

                <h1>
                    Something went wrong
                </h1>

                <p>
                    We couldn't load this teaching area right now.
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

        loadTeachingArea();

    }
);