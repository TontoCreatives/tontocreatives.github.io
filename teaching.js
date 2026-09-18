/* =========================================================
   TONTO CREATIVES — TEACHING HUB
   Sanity-powered teaching areas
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
   DOM ELEMENTS
   ========================================================= */

const teachingGrid =
    document.getElementById("teaching-hub-grid");

const teachingFilters =
    document.getElementById("teaching-filters");

const teachingCount =
    document.getElementById("teaching-count");


/* =========================================================
   DATA
   ========================================================= */

let teachingData = [];

let activeFilter = "all";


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
   LOAD TEACHING AREAS
   ========================================================= */

async function loadTeachingAreas() {

    if (!teachingGrid) {
        return;
    }

    const query = `

        *[
            _type == "teaching" &&
            published == true &&
            defined(slug.current)
        ]

        | order(
            coalesce(order, 999) asc,
            title asc
        )

        {

            _id,

            title,

            "slug": slug.current,

            category,

            shortDescription,

            level,

            topics,

            "image": coverImage.asset->url,

            featured,

            published,

            order

        }

    `;


    const apiUrl =
        `${SANITY_API_URL}?query=${encodeURIComponent(query)}`;


    try {

        console.log(
            "Loading teaching areas from Sanity..."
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


        teachingData =
            data.result || [];


        console.log(
            `Loaded ${teachingData.length} teaching area(s).`
        );


        buildTeachingFilters();

        renderTeachingAreas();


    } catch (error) {

        console.error(
            "Unable to load teaching areas:",
            error
        );


        teachingGrid.innerHTML = `

            <div class="teaching-error">

                <p>
                    Teaching information could not
                    be loaded right now.
                </p>

            </div>

        `;


        if (teachingCount) {

            teachingCount.textContent =
                "Unable to load teaching areas.";

        }

    }

}


/* =========================================================
   BUILD FILTERS
   ========================================================= */

function buildTeachingFilters() {

    if (!teachingFilters) {
        return;
    }


    const categories =
        [
            ...new Set(
                teachingData
                    .map(item => item.category)
                    .filter(Boolean)
            )
        ];


    teachingFilters.innerHTML = `

        <button
            class="teaching-filter active"
            data-filter="all">

            All

        </button>

    `;


    categories.forEach(category => {

        const button =
            document.createElement("button");


        button.className =
            "teaching-filter";


        button.dataset.filter =
            category;


        button.textContent =
            formatTeachingCategory(category);


        teachingFilters.appendChild(button);

    });


    teachingFilters
        .querySelectorAll(".teaching-filter")
        .forEach(button => {

            button.addEventListener(
                "click",
                () => {

                    teachingFilters
                        .querySelectorAll(".teaching-filter")
                        .forEach(item => {

                            item.classList.remove("active");

                        });


                    button.classList.add("active");


                    activeFilter =
                        button.dataset.filter;


                    renderTeachingAreas();

                }
            );

        });

}


/* =========================================================
   RENDER TEACHING AREAS
   ========================================================= */

function renderTeachingAreas() {

    if (!teachingGrid) {
        return;
    }


    let filteredTeaching =
        teachingData;


    if (activeFilter !== "all") {

        filteredTeaching =
            teachingData.filter(
                item =>
                    item.category === activeFilter
            );

    }


    if (teachingCount) {

        const total =
            filteredTeaching.length;

        teachingCount.textContent =
            `${total} teaching area${total === 1 ? "" : "s"}`;

    }


    if (filteredTeaching.length === 0) {

        teachingGrid.innerHTML = `

            <div class="teaching-empty">

                <p>
                    No teaching areas are available
                    in this category yet.
                </p>

            </div>

        `;

        return;

    }


    teachingGrid.innerHTML =
        filteredTeaching
            .map(area => {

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


                const slug =
                    area.slug ||
                    "";


                const image =
                    area.image ||
                    "";


                const topics =
                    Array.isArray(area.topics)
                        ? area.topics
                        : [];


                return `

                    <article
                        class="teaching-hub-card">


                        ${
                            image
                                ? `

                                    <div
                                        class="teaching-hub-image">

                                        <img
                                            src="${escapeHTML(image)}"
                                            alt="${escapeHTML(title)}"
                                            loading="lazy">

                                    </div>

                                `
                                : ""
                        }


                        <div
                            class="teaching-hub-content">


                            <span
                                class="teaching-hub-category">

                                ${escapeHTML(category)}

                            </span>


                            <h2>

                                ${escapeHTML(title)}

                            </h2>


                            <p>

                                ${escapeHTML(description)}

                            </p>


                            <div
                                class="teaching-hub-meta">


                                ${
                                    level
                                        ? `

                                            <span
                                                class="teaching-meta-item">

                                                ${escapeHTML(level)}

                                            </span>

                                        `
                                        : ""
                                }


                                ${
                                    area.featured
                                        ? `

                                            <span
                                                class="teaching-meta-item">

                                                Featured

                                            </span>

                                        `
                                        : ""
                                }

                            </div>


                            ${
                                topics.length
                                    ? `

                                        <div
                                            class="teaching-topics">

                                            ${topics
                                                .slice(0, 5)
                                                .map(topic => `

                                                    <span
                                                        class="teaching-topic">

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
                                            href="teaching-area.html?slug=${encodeURIComponent(slug)}"
                                            class="teaching-hub-link">

                                            Explore this area →

                                        </a>

                                    `
                                    : ""
                            }


                        </div>

                    </article>

                `;

            })
            .join("");

}


/* =========================================================
   START
   ========================================================= */

document.addEventListener(
    "DOMContentLoaded",
    () => {

        loadTeachingAreas();

    }
);