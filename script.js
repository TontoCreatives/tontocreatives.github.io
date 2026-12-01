/* =========================================================
   TONTO CREATIVES
   Main JavaScript
   Portfolio · Sanity CMS · Dynamic Filters
   Featured Project · Teaching Areas · Articles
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
   HOMEPAGE EDITORIAL CONTROL
========================================================= */

/*
   HOW THE HOMEPAGE "FEATURED PROJECT" IS CHOSEN
   1. In Sanity, switch ON "Featured Project" on a project
      and publish it. The newest featured project is shown.
   2. If none is switched on, the newest project is shown.

   OPTIONAL OVERRIDE: type a project slug between the quotes
   to force one specific project. Leave "" to let Sanity decide.
*/

const FEATURED_PROJECT_SLUG = "";


/* =========================================================
   IMAGE HELPERS
========================================================= */

/*
   Sanity serves resized, modern-format images when you add
   parameters to the URL. Smaller files = faster pages.
*/

function sanityImage(url, width = 900) {

    if (!url || typeof url !== "string") {
        return "";
    }

    if (!url.includes("cdn.sanity.io")) {
        return url;
    }

    const joiner =
        url.includes("?") ? "&" : "?";

    return `${url}${joiner}w=${width}&auto=format&q=80`;

}


/*
   If ANY image fails to load, swap in a clean branded
   placeholder instead of the browser's broken-image icon.
*/

const IMAGE_PLACEHOLDER =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000">
            <defs>
                <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stop-color="#16203a"/>
                    <stop offset="1" stop-color="#2a1f17"/>
                </linearGradient>
            </defs>
            <rect width="800" height="1000" fill="url(#g)"/>
            <text x="400" y="510" text-anchor="middle"
                  font-family="Georgia, serif" font-size="54"
                  fill="#d7a36a" opacity=".85">Tonto Creatives</text>
        </svg>`
    );

document.addEventListener(
    "error",
    event => {

        const element = event.target;

        if (
            element &&
            element.tagName === "IMG" &&
            !element.dataset.failed &&
            element.getAttribute("src") !== ""
        ) {

            element.dataset.failed = "1";

            element.classList.add("img-failed");

            element.src = IMAGE_PLACEHOLDER;

        }

    },
    true
);


/* =========================================================
   DOM ELEMENTS
========================================================= */

const portfolioGrid =
    document.getElementById("portfolio-grid");

const portfolioFilters =
    document.getElementById("portfolio-filters");

const teachingGrid =
    document.getElementById("teaching-grid");

const articlesGrid =
    document.getElementById("articles-grid");


/* =========================================================
   PROJECT DATA
========================================================= */

let portfolioData = [];


/* =========================================================
   TEACHING DATA
========================================================= */

let teachingData = [];


/* =========================================================
   ARTICLE DATA
========================================================= */

let articleData = [];


/* =========================================================
   PROJECT CATEGORY LABELS
========================================================= */

const CATEGORY_LABELS = {

    "brand-identity":
        "Brand Identity",

    "graphic-design":
        "Graphic Design",

    "web-development":
        "Web Development",

    "ict-technology":
        "ICT & Technology",

    "automation":
        "Automation",

    "photography-media":
        "Photography & Media",

    "ui-ux":
        "UI / UX",

    "education":
        "Education",

    "other":
        "Other"

};


/* =========================================================
   TEACHING CATEGORY LABELS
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
   ARTICLE CATEGORY LABELS
========================================================= */

const ARTICLE_CATEGORY_LABELS = {

    "graphic-design":
        "Graphic Design",

    "ict-technology":
        "ICT & Technology",

    "education":
        "Education",

    "hardware":
        "Hardware",

    "web-digital":
        "Web & Digital",

    "personal-professional":
        "Personal / Professional"

};


/* =========================================================
   FORMAT PROJECT CATEGORY
========================================================= */

function formatCategory(category) {

    return CATEGORY_LABELS[category] || "Project";

}


/* =========================================================
   FORMAT TEACHING CATEGORY
========================================================= */

function formatTeachingCategory(category) {

    return (
        TEACHING_CATEGORY_LABELS[category] ||
        "Teaching"
    );

}


/* =========================================================
   FORMAT ARTICLE CATEGORY
========================================================= */

function formatArticleCategory(category) {

    return (
        ARTICLE_CATEGORY_LABELS[category] ||
        "Article"
    );

}


/* =========================================================
   FORMAT TEACHING LEVEL
========================================================= */

function formatTeachingLevel(level) {

    const labels = {

        beginner:
            "Beginner",

        intermediate:
            "Intermediate",

        advanced:
            "Advanced",

        mixed:
            "Mixed Levels"

    };

    return (
        labels[level] ||
        level ||
        ""
    );

}


/* =========================================================
   FORMAT ARTICLE DATE
========================================================= */

function formatArticleDate(date) {

    if (!date) {
        return "";
    }


    const parsedDate =
        new Date(date);


    if (Number.isNaN(
        parsedDate.getTime()
    )) {

        return "";

    }


    return parsedDate.toLocaleDateString(
        "en-GB",
        {
            day: "2-digit",
            month: "short",
            year: "numeric"
        }
    );

}


/* =========================================================
   FORMAT ARTICLE READING TIME
========================================================= */

function formatReadingTime(minutes) {

    if (
        minutes === null ||
        minutes === undefined ||
        minutes === ""
    ) {

        return "";

    }


    const value =
        Number(minutes);


    if (
        Number.isNaN(value) ||
        value <= 0
    ) {

        return "";

    }


    return `${value} min read`;

}


/* =========================================================
   LOAD PROJECTS FROM SANITY
========================================================= */

async function loadProjectsFromSanity() {

    if (!portfolioGrid) {

        console.warn(
            "Portfolio grid was not found."
        );

        return;

    }


    const query = `
        *[
            _type == "project" &&
            defined(slug.current) &&
            (!defined(published) || published == true)
        ]
        | order(date desc)
        {
            _id,
            title,
            "slug": slug.current,
            projectType,
            shortDescription,
            "image": coverImage.asset->url,
            client,
            date,
            services,
            tools,
            featured,
            tags
        }
    `;


    const apiUrl =
        `${SANITY_API_URL}?query=${encodeURIComponent(query)}`;


    try {

        console.log(
            "Loading projects from Sanity..."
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


        portfolioData =
            data.result || [];


        console.log(
            `Loaded ${portfolioData.length} project(s) from Sanity.`
        );


        buildPortfolioFilters();


        renderFeaturedProject();

        renderHeroMosaic();


        renderPortfolio();


    } catch (error) {

        console.error(
            "Unable to load projects from Sanity:",
            error
        );


        const featuredSection =
            document.getElementById(
                "featured-project"
            );

        if (featuredSection) {

            featuredSection.style.display =
                "none";

        }


        portfolioGrid.innerHTML = `
            <div class="portfolio-error">

                <p>
                    Unable to load projects right now.
                </p>

                <p>
                    Please check your connection and try again.
                </p>

                <p class="portfolio-error-detail">
                    ${escapeHTML(
                        (error && error.message) ||
                        String(error)
                    )}
                    ·
                    ${escapeHTML(location.origin)}
                </p>

                <button
                    type="button"
                    class="btn btn-secondary"
                    id="retry-projects">

                    Try again

                </button>

            </div>
        `;


        const retryButton =
            document.getElementById(
                "retry-projects"
            );

        if (retryButton) {

            retryButton.addEventListener(
                "click",
                () => {

                    if (featuredSection) {

                        featuredSection.style.display =
                            "";

                        featuredSection.classList.add(
                            "is-loading"
                        );

                    }

                    loadProjectsFromSanity();

                }
            );

        }

    }

}


/* =========================================================
   LOAD TEACHING AREAS FROM SANITY
========================================================= */

async function loadTeachingFromSanity() {

    if (!teachingGrid) {

        console.warn(
            "Teaching grid was not found."
        );

        return;

    }


    const query = `
        *[
            _type == "teaching" &&
            published == true &&
            featured == true &&
            defined(slug.current)
        ]
        | order(coalesce(order, 999) asc, title asc)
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
            `Loaded ${teachingData.length} featured teaching area(s) from Sanity.`
        );


        renderTeachingAreas();


    } catch (error) {

        console.error(
            "Unable to load teaching areas from Sanity:",
            error
        );


        teachingGrid.innerHTML = `
            <div class="teaching-empty">

                <p>
                    Teaching information could not be loaded right now.
                </p>

            </div>
        `;

    }

}


/* =========================================================
   RENDER TEACHING AREAS
========================================================= */

function renderTeachingAreas() {

    if (!teachingGrid) {
        return;
    }


    if (teachingData.length === 0) {

        teachingGrid.innerHTML = `
            <div class="teaching-empty">

                <p>
                    Teaching resources are being prepared.
                </p>

            </div>
        `;

        return;

    }


    const featuredTeaching =
        teachingData.slice(0, 4);


    teachingGrid.innerHTML =
        featuredTeaching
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


                const image =
                    sanityImage(area.image, 900);


                const slug =
                    area.slug ||
                    "";


                return `
                    <article class="teaching-card">

                        ${
                            image
                                ? `
                                    <div class="teaching-card-image">

                                        <img
                                            src="${escapeHTML(image)}"
                                            alt="${escapeHTML(title)}"
                                            loading="lazy"
                                            decoding="async">

                                    </div>
                                `
                                : ""
                        }


                        <div class="teaching-card-content">

                            <span>
                                ${escapeHTML(category)}
                            </span>


                            <h3>
                                ${escapeHTML(title)}
                            </h3>


                            <p>
                                ${escapeHTML(description)}
                            </p>


                            ${
                                level
                                    ? `
                                        <small class="teaching-level">
                                            ${escapeHTML(level)}
                                        </small>
                                    `
                                    : ""
                            }


                            ${
                                slug
                                    ? `
                                        <a
                                            href="teaching-area.html?slug=${encodeURIComponent(slug)}"
                                            class="teaching-link">

                                            Explore Teaching →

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
   LOAD ARTICLES FROM SANITY
========================================================= */

async function loadArticlesFromSanity() {

    if (!articlesGrid) {

        console.warn(
            "Articles grid was not found."
        );

        return;

    }


    /*
       Articles are considered published when:

       1. They are not drafts.
       2. They have a publication date.
       3. They have a valid slug.

       This matches the publishing logic used
       by the dynamic article page.
    */

    const query = `
        *[
            _type == "article" &&
            !(_id in path("drafts.**")) &&
            defined(slug.current) &&
            defined(publishedAt)
        ]
        | order(publishedAt desc)
        {
            _id,
            title,
            "slug": slug.current,
            excerpt,
            category,
            publishedAt,
            readingTime,
            "image": featuredImage.asset->url,
            featured
        }
    `;


    const apiUrl =
        `${SANITY_API_URL}?query=${encodeURIComponent(query)}`;


    try {

        console.log(
            "Loading articles from Sanity..."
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


        articleData =
            data.result || [];


        console.log(
            `Loaded ${articleData.length} article(s) from Sanity.`
        );


        renderArticles();


    } catch (error) {

        console.error(
            "Unable to load articles from Sanity:",
            error
        );


        articlesGrid.innerHTML = `
            <div class="articles-empty">

                <p>
                    Articles could not be loaded right now.
                </p>

                <p>
                    Please refresh the page and try again.
                </p>

            </div>
        `;

    }

}


/* =========================================================
   RENDER ARTICLES
========================================================= */

function renderArticles() {

    if (!articlesGrid) {
        return;
    }


    if (articleData.length === 0) {

        articlesGrid.innerHTML = `
            <div class="articles-empty">

                <p>
                    Articles and insights are being prepared.
                </p>

            </div>
        `;

        return;

    }


    /*
       Editorial logic:

       If featured articles exist,
       use them first.

       Otherwise use the newest articles.

       The homepage remains limited to four cards.
    */

    const featuredArticles =
        articleData.filter(
            article =>
                article.featured === true
        );


    let articlesToDisplay;


    if (featuredArticles.length > 0) {

        articlesToDisplay =
            featuredArticles.slice(0, 4);

    } else {

        articlesToDisplay =
            articleData.slice(0, 4);

    }


    articlesGrid.innerHTML =
        articlesToDisplay
            .map(article => {

                const title =
                    article.title ||
                    "Untitled Article";


                const category =
                    formatArticleCategory(
                        article.category
                    );


                const excerpt =
                    article.excerpt ||
                    "Insights and practical ideas from Tonto Creatives.";


                const date =
                    formatArticleDate(
                        article.publishedAt
                    );


                const readingTime =
                    formatReadingTime(
                        article.readingTime
                    );


                const slug =
                    article.slug ||
                    "";


                const metaItems = [];


                if (readingTime) {

                    metaItems.push(
                        `<span>${escapeHTML(readingTime)}</span>`
                    );

                }


                if (date) {

                    metaItems.push(
                        `<span>${escapeHTML(date)}</span>`
                    );

                }


                return `
                    <article class="article-card">

                        <span class="article-category">
                            ${escapeHTML(category)}
                        </span>


                        <h3>
                            ${escapeHTML(title)}
                        </h3>


                        <p>
                            ${escapeHTML(excerpt)}
                        </p>


                        ${
                            metaItems.length
                                ? `
                                    <div class="article-meta">

                                        ${metaItems.join("")}

                                    </div>
                                `
                                : ""
                        }


                        ${
                            slug
                                ? `
                                    <a
                                        href="article.html?slug=${encodeURIComponent(slug)}">

                                        Read Article →

                                    </a>
                                `
                                : `
                                    <span>
                                        Article unavailable
                                    </span>
                                `
                        }

                    </article>
                `;

            })
            .join("");

}


/* =========================================================
   BUILD DYNAMIC PORTFOLIO FILTERS
========================================================= */

function buildPortfolioFilters() {

    if (!portfolioFilters) {
        return;
    }


    portfolioFilters.innerHTML = `
        <button
            class="filter-btn active"
            data-filter="all">

            All

        </button>
    `;


    const categories = [
        ...new Set(
            portfolioData
                .map(
                    project =>
                        project.projectType
                )
                .filter(Boolean)
        )
    ];


    const preferredOrder = [

        "graphic-design",
        "brand-identity",
        "web-development",
        "ict-technology",
        "automation",
        "ui-ux",
        "photography-media",
        "education",
        "other"

    ];


    categories.sort((a, b) => {

        const indexA =
            preferredOrder.indexOf(a);

        const indexB =
            preferredOrder.indexOf(b);


        if (
            indexA === -1 &&
            indexB === -1
        ) {

            return formatCategory(a)
                .localeCompare(
                    formatCategory(b)
                );

        }


        if (indexA === -1) {
            return 1;
        }


        if (indexB === -1) {
            return -1;
        }


        return indexA - indexB;

    });


    categories.forEach(category => {

        const button =
            document.createElement("button");


        button.className =
            "filter-btn";


        button.dataset.filter =
            category;


        button.textContent =
            formatCategory(category);


        portfolioFilters.appendChild(
            button
        );

    });


    portfolioFilters
        .querySelectorAll(".filter-btn")
        .forEach(button => {

            button.addEventListener(
                "click",
                () => {

                    portfolioFilters
                        .querySelectorAll(
                            ".filter-btn"
                        )
                        .forEach(btn => {

                            btn.classList.remove(
                                "active"
                            );

                        });


                    button.classList.add(
                        "active"
                    );


                    const filter =
                        button.dataset.filter ||
                        "all";


                    renderPortfolio(
                        filter
                    );

                }
            );

        });

}


/* =========================================================
   RENDER PORTFOLIO
========================================================= */

function renderPortfolio(filter = "all") {

    if (!portfolioGrid) {
        return;
    }


    let projects =
        portfolioData;


    if (filter !== "all") {

        projects =
            portfolioData.filter(
                project =>
                    project.projectType ===
                    filter
            );

    }


    if (projects.length === 0) {

        portfolioGrid.innerHTML = `
            <div class="portfolio-empty">

                <p>
                    No projects found in this category yet.
                </p>

            </div>
        `;

        return;

    }


    portfolioGrid.innerHTML =
        projects
            .map((project, index) => {

                const title =
                    project.title ||
                    "Untitled Project";


                const category =
                    formatCategory(
                        project.projectType
                    );


                const description =
                    project.shortDescription ||
                    "A project by Tonto Creatives.";


                const image =
                    sanityImage(project.image, 900) ||
                    IMAGE_PLACEHOLDER;


                const slug =
                    project.slug ||
                    "";


                const number =
                    String(index + 1).padStart(2, "0");

                const year =
                    project.date
                        ? new Date(project.date).getFullYear()
                        : "";

                const meta =
                    [category, year]
                        .filter(Boolean)
                        .join(" · ");

                const href =
                    slug
                        ? `project.html?slug=${encodeURIComponent(slug)}`
                        : "";

                const openTag =
                    href
                        ? `<a class="portfolio-link" href="${href}" aria-label="View ${escapeHTML(title)}">`
                        : `<div class="portfolio-link is-disabled">`;

                const closeTag =
                    href ? `</a>` : `</div>`;

                return `
                    <article class="portfolio-card">

                        ${openTag}

                            <div class="portfolio-image">

                                <img
                                    src="${escapeHTML(image)}"
                                    alt="${escapeHTML(title)}"
                                    loading="lazy"
                                    decoding="async">

                                <span class="portfolio-view">
                                    ${href ? "View case study" : "Coming soon"}
                                    <i aria-hidden="true">↗</i>
                                </span>

                            </div>

                            <div class="portfolio-info">

                                <span class="portfolio-number">
                                    ${number}
                                </span>

                                <div class="portfolio-text">

                                    <h3>
                                        ${escapeHTML(title)}
                                    </h3>

                                    <p class="portfolio-category">
                                        ${escapeHTML(meta)}
                                    </p>

                                    <p class="portfolio-description">
                                        ${escapeHTML(description)}
                                    </p>

                                </div>

                            </div>

                        ${closeTag}

                    </article>
                `;

            })
            .join("");

}


/* =========================================================
   FEATURED PROJECT
========================================================= */

/* =========================================================
   HERO MOSAIC
   A slow drifting wall of your own posters behind the hero.
   Used automatically unless a Hero Banner is set in Sanity.
========================================================= */

function renderHeroMosaic() {

    const mosaic =
        document.getElementById("hero-mosaic");

    if (!mosaic) {
        return;
    }

    const posters =
        portfolioData
            .filter(project => project.image)
            .slice(0, 6);

    if (posters.length < 2) {
        return;
    }

    /* the list is repeated so the loop has no visible seam */

    mosaic.innerHTML =
        [...posters, ...posters]
            .map(project => `
                <img
                    src="${escapeHTML(sanityImage(project.image, 560))}"
                    alt=""
                    decoding="async"
                    loading="lazy">
            `)
            .join("");

    const banner =
        document.getElementById("hero-banner");

    if (banner) {
        banner.classList.add("has-mosaic");
    }

}


function renderFeaturedProject() {

    const section =
        document.getElementById(
            "featured-project"
        );


    if (!section) {
        return;
    }


    /*
       Priority:
       1. the manual slug override (if set and found)
       2. newest project with "Featured Project" switched on
       3. newest project
    */

    const project =
        (
            FEATURED_PROJECT_SLUG &&
            portfolioData.find(
                item =>
                    item.slug ===
                    FEATURED_PROJECT_SLUG
            )
        ) ||
        portfolioData.find(
            item =>
                item.featured === true
        ) ||
        portfolioData[0];


    if (!project) {

        section.style.display =
            "none";


        return;

    }


    section.classList.remove(
        "is-loading"
    );


    const image =
        document.getElementById(
            "featured-project-image"
        );


    const title =
        document.getElementById(
            "featured-project-title"
        );


    const category =
        document.getElementById(
            "featured-project-category"
        );


    const description =
        document.getElementById(
            "featured-project-description"
        );


    const link =
        document.getElementById(
            "featured-project-link"
        );


    if (image) {

        /*
           Match the frame to the poster's own proportions so a
           poster is never cropped, whatever shape it is.
        */

        const frame =
            image.parentElement;

        image.onload = () => {

            if (
                image.naturalWidth &&
                image.naturalHeight &&
                frame
            ) {

                const ratio =
                    Math.min(
                        Math.max(
                            image.naturalWidth /
                            image.naturalHeight,
                            0.6
                        ),
                        1.7
                    );

                frame.style.aspectRatio =
                    String(ratio);

            }

        };


        image.src =
            sanityImage(project.image, 1400) ||
            IMAGE_PLACEHOLDER;


        /* small blurred copy tints the whole panel */

        if (project.image) {

            section.style.setProperty(
                "--poster",
                `url("${sanityImage(project.image, 240)}")`
            );

        }

        image.alt =
            project.title ||
            "Featured project";

        image.loading =
            "lazy";

        image.decoding =
            "async";

    }


    if (title) {

        title.textContent =
            project.title || "";

    }


    if (category) {

        category.textContent =
            formatCategory(
                project.projectType
            );

    }


    if (description) {

        description.textContent =
            project.shortDescription ||
            "Featured project by Tonto Creatives.";

    }


    if (link) {

        link.href =
            `project.html?slug=${encodeURIComponent(
                project.slug
            )}`;

    }

}


/* =========================================================
   ESCAPE HTML
========================================================= */

function escapeHTML(value) {

    if (
        value === null ||
        value === undefined
    ) {

        return "";

    }


    return String(value)

        .replace(
            /&/g,
            "&amp;"
        )

        .replace(
            /</g,
            "&lt;"
        )

        .replace(
            />/g,
            "&gt;"
        )

        .replace(
            /"/g,
            "&quot;"
        )

        .replace(
            /'/g,
            "&#039;"
        );

}


/* =========================================================
   LEGACY / COMPATIBILITY PROJECT MODAL
========================================================= */

function openProject(projectId) {

    const project =
        portfolioData.find(
            item =>
                item._id === projectId ||
                item.id === projectId
        );


    if (!project) {

        console.warn(
            "Project not found:",
            projectId
        );

        return;

    }


    const modal =
        document.getElementById(
            "project-modal"
        );


    if (!modal) {

        if (project.slug) {

            window.location.href =
                `project.html?slug=${encodeURIComponent(
                    project.slug
                )}`;

        }

        return;

    }


    const modalTitle =
        document.getElementById(
            "modal-title"
        );


    const modalImage =
        document.getElementById(
            "modal-image"
        );


    const modalDescription =
        document.getElementById(
            "modal-description"
        );


    if (modalTitle) {

        modalTitle.textContent =
            project.title || "";

    }


    if (modalImage) {

        modalImage.src =
            project.image || "";

        modalImage.alt =
            project.title || "";

    }


    if (modalDescription) {

        modalDescription.textContent =
            project.shortDescription || "";

    }


    modal.classList.add(
        "active"
    );


    document.body.classList.add(
        "modal-open"
    );

}


/* =========================================================
   CLOSE PROJECT MODAL
========================================================= */

function closeProject() {

    const modal =
        document.getElementById(
            "project-modal"
        );


    if (!modal) {
        return;
    }


    modal.classList.remove(
        "active"
    );


    document.body.classList.remove(
        "modal-open"
    );

}


/* =========================================================
   MODAL BACKDROP
========================================================= */

document.addEventListener(
    "click",
    event => {

        const modal =
            document.getElementById(
                "project-modal"
            );


        if (!modal) {
            return;
        }


        if (event.target === modal) {

            closeProject();

        }

    }
);


/* =========================================================
   ESCAPE KEY
========================================================= */

document.addEventListener(
    "keydown",
    event => {

        if (event.key === "Escape") {

            closeProject();

        }

    }
);


/* =========================================================
   SCROLL REVEAL
========================================================= */

function initReveal() {

    const revealElements =
        document.querySelectorAll(
            ".reveal, .fade-up, .animate-on-scroll"
        );


    if (!revealElements.length) {
        return;
    }


    const observer =
        new IntersectionObserver(
            entries => {

                entries.forEach(
                    entry => {

                        if (
                            entry.isIntersecting
                        ) {

                            entry.target.classList.add(
                                "visible"
                            );


                            observer.unobserve(
                                entry.target
                            );

                        }

                    }
                );

            },
            {
                threshold: 0.1
            }
        );


    revealElements.forEach(
        element => {

            observer.observe(
                element
            );

        }
    );

}


/* =========================================================
   INITIALIZE
========================================================= */

document.addEventListener(
    "DOMContentLoaded",
    () => {

        /*
           Sanity portfolio system.
        */

        loadProjectsFromSanity();


        /*
           Sanity teaching system.
        */

        loadTeachingFromSanity();


        /*
           Sanity article system.
        */

        loadArticlesFromSanity();


        /*
           Existing scroll animations.
        */

        initReveal();

    }
);