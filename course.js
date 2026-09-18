/* =========================================================
   TONTO CREATIVES — COURSE / LEARNING PATH PAGE
   Loads one Course from Sanity
   + Loads its Modules
   + Loads Course Resources
   + Loads Module Resources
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
    document.getElementById("course-page");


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
   LABELS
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


const LEVEL_LABELS = {

    beginner: "Beginner",

    intermediate: "Intermediate",

    advanced: "Advanced",

    mixed: "Mixed Levels"

};


const CATEGORY_LABELS = {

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
   FORMATTERS
   ========================================================= */

function formatResourceType(type) {

    return (
        RESOURCE_TYPE_LABELS[type] ||
        type ||
        "Resource"
    );

}


function formatLevel(level) {

    return (
        LEVEL_LABELS[level] ||
        level ||
        ""
    );

}


function formatCategory(category) {

    return (
        CATEGORY_LABELS[category] ||
        category ||
        "Teaching"
    );

}


/* =========================================================
   GET COURSE SLUG
   ========================================================= */

function getCourseSlug() {

    const params =
        new URLSearchParams(
            window.location.search
        );

    return params.get("slug");

}


/* =========================================================
   LOAD COURSE
   ========================================================= */

async function loadCourse() {

    const slug =
        getCourseSlug();


    if (!slug) {

        renderNotFound(
            "No course was specified."
        );

        return;

    }


    const query = `

        *[
            _type == "course" &&
            published == true &&
            slug.current == $slug
        ][0]

        {

            _id,

            title,

            "slug": slug.current,

            shortDescription,

            description,

            level,

            duration,

            topics,

            "image": coverImage.asset->url,

            featured,

            published,

            order,

            seoTitle,

            seoDescription,


            /* =================================================
               TEACHING AREA
               ================================================= */

            "teachingArea": teachingArea->{

                _id,

                title,

                "slug": slug.current,

                category,

                level

            },


            /* =================================================
               COURSE RESOURCES
               ================================================= */

            "resources": resources[]->{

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

            },


            /* =================================================
               COURSE MODULES
               ================================================= */

            "modules": *[
                _type == "courseModule" &&
                published == true &&
                references(^._id)
            ]
            | order(coalesce(order, 999) asc, title asc)
            {

                _id,

                title,

                "slug": slug.current,

                shortDescription,

                description,

                topics,

                duration,

                order,

                published,


                /* =============================================
                   MODULE RESOURCES
                   ============================================= */

                "resources": resources[]->{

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

        }

    `;


    const apiUrl =
        `${SANITY_API_URL}?query=${encodeURIComponent(query)}&${
            encodeURIComponent("$slug")
        }=${encodeURIComponent(slug)}`;


    try {

        console.log(
            `Loading course: ${slug}`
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


        const course =
            data.result;


        if (!course) {

            renderNotFound(
                "This course could not be found."
            );

            return;

        }


        renderCourse(
            course
        );


    } catch (error) {

        console.error(
            "Unable to load course:",
            error
        );


        renderError();

    }

}


/* =========================================================
   RENDER COURSE
   ========================================================= */

function renderCourse(course) {

    const title =
        course.title ||
        "Course";


    const description =
        course.shortDescription ||
        "A practical learning path by Tonto Creatives.";


    const level =
        formatLevel(
            course.level
        );


    const duration =
        course.duration ||
        "";


    const image =
        course.image ||
        "";


    const topics =
        Array.isArray(course.topics)
            ? course.topics
            : [];


    const body =
        Array.isArray(course.description)
            ? course.description
            : [];


    const resources =
        Array.isArray(course.resources)
            ? course.resources
            : [];


    const modules =
        Array.isArray(course.modules)
            ? course.modules
            : [];


    const teachingArea =
        course.teachingArea ||
        null;


    document.title =
        course.seoTitle ||
        `${title} | Tonto Creatives`;


    const metaDescription =
        document.querySelector(
            'meta[name="description"]'
        );


    if (metaDescription) {

        metaDescription.setAttribute(
            "content",
            course.seoDescription ||
            description
        );

    }


    page.innerHTML = `

        <!-- =================================================
             HERO
             ================================================= -->

        <section class="course-hero">

            <div class="container">

                <div class="course-hero-inner">


                    ${
                        teachingArea &&
                        teachingArea.slug

                            ? `

                                <a
                                    href="teaching-area.html?slug=${encodeURIComponent(
                                        teachingArea.slug
                                    )}"
                                    class="course-back-link">

                                    ← Back to
                                    ${escapeHTML(
                                        teachingArea.title ||
                                        "Teaching Area"
                                    )}

                                </a>

                            `

                            : `

                                <a
                                    href="teaching.html"
                                    class="course-back-link">

                                    ← Back to Teaching

                                </a>

                            `
                    }


                    ${
                        teachingArea &&
                        teachingArea.category

                            ? `

                                <span
                                    class="course-category">

                                    ${escapeHTML(
                                        formatCategory(
                                            teachingArea.category
                                        )
                                    )}

                                </span>

                            `

                            : ""
                    }


                    <h1>

                        ${escapeHTML(title)}

                    </h1>


                    <p
                        class="course-intro">

                        ${escapeHTML(description)}

                    </p>


                    <div
                        class="course-meta">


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


                        ${
                            modules.length

                                ? `

                                    <span>

                                        ${modules.length}
                                        ${
                                            modules.length === 1
                                                ? " Module"
                                                : " Modules"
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
                            course.featured

                                ? `

                                    <span>

                                        Featured Course

                                    </span>

                                `

                                : ""
                        }


                    </div>


                    ${
                        image

                            ? `

                                <div
                                    class="course-cover">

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


        <!-- =================================================
             CONTENT
             ================================================= -->

        <section
            class="course-content">

            <div class="container">

                <div
                    class="course-layout">


                    <main
                        class="course-main">


                        <!-- DESCRIPTION -->

                        <section>

                            <h2>
                                About This Course
                            </h2>


                            <div
                                class="course-description">

                                ${
                                    body.length

                                        ? renderPortableText(
                                            body
                                        )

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


                        <!-- TOPICS -->

                        ${
                            topics.length

                                ? `

                                    <section
                                        class="course-topics">

                                        <h2>
                                            What You'll Learn
                                        </h2>


                                        <div
                                            class="course-topic-list">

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


                        <!-- =================================================
                             MODULES
                             ================================================= -->

                        <section
                            class="course-modules">


                            <div
                                class="course-modules-heading">

                                <div>

                                    <span
                                        class="course-modules-label">

                                        LEARNING PATH

                                    </span>


                                    <h2>

                                        Course Modules

                                    </h2>

                                </div>


                                ${
                                    modules.length

                                        ? `

                                            <span
                                                class="course-module-count">

                                                ${modules.length}
                                                ${
                                                    modules.length === 1
                                                        ? " module"
                                                        : " modules"
                                                }

                                            </span>

                                        `

                                        : ""
                                }


                            </div>


                            ${
                                modules.length

                                    ? `

                                        <div
                                            class="course-module-list">

                                            ${modules
                                                .map(
                                                    (module, index) =>
                                                        renderModule(
                                                            module,
                                                            index
                                                        )
                                                )
                                                .join("")}

                                        </div>

                                    `

                                    : `

                                        <div
                                            class="course-modules-empty">

                                            <h3>

                                                Course modules are
                                                coming soon

                                            </h3>


                                            <p>

                                                The structured learning
                                                path for this course
                                                will appear here.

                                            </p>

                                        </div>

                                    `
                            }


                        </section>


                        <!-- =================================================
                             COURSE RESOURCES
                             ================================================= -->

                        ${
                            resources.length

                                ? `

                                    <section
                                        class="course-resources">


                                        <div
                                            class="course-resources-heading">

                                            <h2>
                                                Course Resources
                                            </h2>


                                            <span
                                                class="course-resource-count">

                                                ${resources.length}
                                                ${
                                                    resources.length === 1
                                                        ? " resource"
                                                        : " resources"
                                                }

                                            </span>


                                        </div>


                                        <div
                                            class="course-resource-grid">

                                            ${resources
                                                .map(
                                                    resource =>
                                                        renderResourceCard(
                                                            resource
                                                        )
                                                )
                                                .join("")}

                                        </div>


                                    </section>

                                `

                                : ""
                        }


                    </main>


                    <!-- =================================================
                         SIDEBAR
                         ================================================= -->

                    <aside
                        class="course-sidebar">


                        ${
                            teachingArea

                                ? `

                                    <div
                                        class="course-sidebar-card">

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
                                                        class="course-actions">

                                                        <a
                                                            href="teaching-area.html?slug=${encodeURIComponent(
                                                                teachingArea.slug
                                                            )}"
                                                            class="course-action">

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


                        ${
                            level

                                ? `

                                    <div
                                        class="course-sidebar-card">

                                        <h3>
                                            Level
                                        </h3>

                                        <p>

                                            ${escapeHTML(level)}

                                        </p>

                                    </div>

                                `

                                : ""
                        }


                        ${
                            duration

                                ? `

                                    <div
                                        class="course-sidebar-card">

                                        <h3>
                                            Duration
                                        </h3>

                                        <p>

                                            ${escapeHTML(duration)}

                                        </p>

                                    </div>

                                `

                                : ""
                        }


                        ${
                            modules.length

                                ? `

                                    <div
                                        class="course-sidebar-card">

                                        <h3>
                                            Course Structure
                                        </h3>

                                        <p>

                                            ${modules.length}
                                            ${
                                                modules.length === 1
                                                    ? " learning module"
                                                    : " learning modules"
                                            }

                                        </p>

                                    </div>

                                `

                                : ""
                        }


                        ${
                            topics.length

                                ? `

                                    <div
                                        class="course-sidebar-card">

                                        <h3>
                                            Topics
                                        </h3>

                                        <p>

                                            ${topics.length}
                                            ${
                                                topics.length === 1
                                                    ? " topic"
                                                    : " topics"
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
   RENDER MODULE
   ========================================================= */

function renderModule(module, index) {

    const title =
        module.title ||
        `Module ${index + 1}`;


    const description =
        module.shortDescription ||
        "";


    const duration =
        module.duration ||
        "";


    const topics =
        Array.isArray(module.topics)
            ? module.topics
            : [];


    const resources =
        Array.isArray(module.resources)
            ? module.resources
            : [];


    return `

        <article
            class="course-module-card">


            <div
                class="course-module-number">

                ${String(
                    index + 1
                ).padStart(2, "0")}

            </div>


            <div
                class="course-module-content">


                <div
                    class="course-module-meta">


                    <span>

                        Module ${index + 1}

                    </span>


                    ${
                        duration

                            ? `

                                <span>

                                    ${escapeHTML(
                                        duration
                                    )}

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
                                            ? " resource"
                                            : " resources"
                                    }

                                </span>

                            `

                            : ""
                    }


                </div>


                <h3>

                    ${escapeHTML(title)}

                </h3>


                ${
                    description

                        ? `

                            <p>

                                ${escapeHTML(
                                    description
                                )}

                            </p>

                        `

                        : ""
                }


                ${
                    topics.length

                        ? `

                            <div
                                class="course-module-topics">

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

                        `

                        : ""
                }


                ${
                    resources.length

                        ? `

                            <div
                                class="course-module-resources">

                                <h4>
                                    Module Resources
                                </h4>


                                <div
                                    class="course-module-resource-list">

                                    ${resources
                                        .map(
                                            resource =>
                                                renderModuleResource(
                                                    resource
                                                )
                                        )
                                        .join("")}

                                </div>

                            </div>

                        `

                        : ""
                }


            </div>


        </article>

    `;

}


/* =========================================================
   MODULE RESOURCE
   ========================================================= */

function renderModuleResource(resource) {

    const title =
        resource.title ||
        "Learning Resource";


    const type =
        formatResourceType(
            resource.resourceType
        );


    const slug =
        resource.slug ||
        "";


    return `

        <div
            class="course-module-resource">


            <span
                class="course-module-resource-type">

                ${escapeHTML(type)}

            </span>


            <div>

                <strong>

                    ${escapeHTML(title)}

                </strong>


                ${
                    resource.shortDescription

                        ? `

                            <p>

                                ${escapeHTML(
                                    resource.shortDescription
                                )}

                            </p>

                        `

                        : ""
                }


                ${
                    slug

                        ? `

                            <a
                                href="resource.html?slug=${encodeURIComponent(
                                    slug
                                )}"
                                class="course-resource-link">

                                Open Resource →

                            </a>

                        `

                        : ""
                }

            </div>


        </div>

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
        formatLevel(
            resource.difficulty
        );


    const slug =
        resource.slug ||
        "";


    return `

        <article
            class="course-resource-card">


            <div
                class="course-resource-meta">


                <span>

                    ${escapeHTML(type)}

                </span>


                ${
                    difficulty

                        ? `

                            <span>

                                ${escapeHTML(
                                    difficulty
                                )}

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
                slug

                    ? `

                        <a
                            href="resource.html?slug=${encodeURIComponent(
                                slug
                            )}"
                            class="course-resource-link">

                            Open Resource →

                        </a>

                    `

                    : ""
            }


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


            if (
                block.style === "h2"
            ) {

                tag = "h2";

            }

            else if (
                block.style === "h3"
            ) {

                tag = "h3";

            }

            else if (
                block.style === "blockquote"
            ) {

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

        <section
            class="course-not-found">

            <div class="container">

                <h1>
                    Course Not Found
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

        <section
            class="course-error">

            <div class="container">

                <h1>
                    Something went wrong
                </h1>


                <p>

                    We couldn't load this course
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

        loadCourse();

    }
);