document.addEventListener("DOMContentLoaded", async () => {

    const loading = document.getElementById("project-loading");
    const content = document.getElementById("project-content");
    const error = document.getElementById("project-error");

    const params = new URLSearchParams(window.location.search);
    const slug = params.get("slug");

    if (!slug) {
        loading.style.display = "none";
        error.style.display = "block";
        return;
    }

    /*
    =========================================================
    SANITY SETTINGS
    =========================================================
    */

    const SANITY_PROJECT_ID = "6mgp6u1k";
    const SANITY_DATASET = "production";
    const SANITY_API_VERSION = "v2025-05-01";

    /*
    =========================================================
    SANITY QUERY
    =========================================================
    */

    const query = `
        *[
            _type == "project" &&
            slug.current == $slug
        ][0]{

            _id,

            title,

            "slug": slug.current,

            projectType,

            shortDescription,

            "coverImageUrl": coverImage.asset->url,

            client,

            date,

            services,

            tools,

            challenge,

            process,

            solution,

            results,

            "gallery": gallery[]{
                "url": asset->url
            },

            projectVideo,

            projectUrl,

            featured,

            tags,

            seoTitle,

            seoDescription,

            "seoImageUrl": seoImage.asset->url,

            /*
            =================================================
            RELATED ARTICLES
            =================================================

            Articles automatically appear here when their
            relatedProjects field references this project.

            An article is considered published when:
            - it is not a draft
            - it has a publishedAt date
            =================================================
            */

            "relatedArticles": *[
                _type == "article" &&
                !(_id in path("drafts.**")) &&
                defined(publishedAt) &&
                references(^._id)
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

                "image": featuredImage.asset->url
            }

        }
    `;

    try {

        /*
        =====================================================
        BUILD SANITY API URL
        =====================================================
        */

        const apiUrl =
            `https://${SANITY_PROJECT_ID}.api.sanity.io/${SANITY_API_VERSION}/data/query/${SANITY_DATASET}` +
            `?query=${encodeURIComponent(query)}` +
            `&$slug=${encodeURIComponent(JSON.stringify(slug))}`;


        /*
        =====================================================
        FETCH PROJECT
        =====================================================
        */

        const response = await fetch(apiUrl);

        if (!response.ok) {

            throw new Error(
                `Sanity request failed: ${response.status}`
            );

        }

        const data = await response.json();

        const project = data.result;


        /*
        =====================================================
        PROJECT NOT FOUND
        =====================================================
        */

        if (!project) {

            loading.style.display = "none";
            error.style.display = "block";

            return;

        }


        /*
        =====================================================
        PAGE TITLE
        =====================================================
        */

        document.title =
            `${project.title} | Tonto Creatives`;


        /*
        =====================================================
        BASIC PROJECT INFORMATION
        =====================================================
        */

        document.getElementById(
            "project-category"
        ).textContent =
            formatProjectType(project.projectType);


        document.getElementById(
            "project-title"
        ).textContent =
            project.title;


        document.getElementById(
            "project-description"
        ).textContent =
            project.shortDescription || "";


        /*
        =====================================================
        COVER IMAGE
        =====================================================
        */

        const cover =
            document.getElementById("project-cover");


        if (project.coverImageUrl) {

            cover.src =
                project.coverImageUrl;

            cover.alt =
                project.title;

        }


        /*
        =====================================================
        PROJECT META
        =====================================================
        */

        document.getElementById(
            "project-client"
        ).textContent =
            project.client || "—";


        document.getElementById(
            "project-date"
        ).textContent =
            formatDate(project.date);


        document.getElementById(
            "project-services"
        ).textContent =
            Array.isArray(project.services)
                ? project.services.join(", ")
                : project.services || "—";


        document.getElementById(
            "project-tools"
        ).textContent =
            Array.isArray(project.tools)
                ? project.tools.join(", ")
                : project.tools || "—";


        /*
        =====================================================
        CHALLENGE
        =====================================================
        */

        const challengeSection =
            document.getElementById(
                "challenge-section"
            );

        const challenge =
            document.getElementById(
                "project-challenge"
            );

        if (project.challenge) {

            challenge.textContent =
                project.challenge;

        } else {

            challengeSection.style.display =
                "none";

        }


        /*
        =====================================================
        SOLUTION
        =====================================================
        */

        const solutionSection =
            document.getElementById(
                "solution-section"
            );

        const solution =
            document.getElementById(
                "project-solution"
            );

        if (project.solution) {

            solution.textContent =
                project.solution;

        } else {

            solutionSection.style.display =
                "none";

        }


        /*
        =====================================================
        RESULTS
        =====================================================
        */

        const resultsSection =
            document.getElementById(
                "results-section"
            );

        const results =
            document.getElementById(
                "project-results"
            );

        if (project.results) {

            results.textContent =
                project.results;

        } else {

            resultsSection.style.display =
                "none";

        }


        /*
        =====================================================
        GALLERY
        =====================================================
        */

        const gallery =
            document.getElementById(
                "project-gallery"
            );


        gallery.innerHTML = "";


        if (
            Array.isArray(project.gallery) &&
            project.gallery.length > 0
        ) {

            project.gallery.forEach(
                (image, index) => {

                    if (!image.url) {
                        return;
                    }

                    const img =
                        document.createElement("img");

                    img.src =
                        image.url;

                    img.alt =
                        `${project.title} — image ${index + 1}`;

                    img.loading =
                        "lazy";

                    img.decoding =
                        "async";

                    gallery.appendChild(img);

                }
            );

        }


        /*
        =====================================================
        RELATED ARTICLES
        =====================================================
        */

        renderRelatedArticles(
            project.relatedArticles
        );


        /*
        =====================================================
        OPTIONAL PROJECT LINK
        =====================================================
        */

        if (project.projectUrl) {

            console.log(
                "Project URL:",
                project.projectUrl
            );

        }


        /*
        =====================================================
        SHOW PROJECT
        =====================================================
        */

        loading.style.display = "none";

        content.style.display = "block";


    } catch (errorMessage) {

        console.error(
            "Unable to load project from Sanity:",
            errorMessage
        );

        loading.style.display = "none";

        error.style.display = "block";

    }

});


/*
=========================================================
RELATED ARTICLES RENDERER
=========================================================
*/

function renderRelatedArticles(articles) {

    const section =
        document.getElementById(
            "project-related"
        );

    const grid =
        document.getElementById(
            "project-related-grid"
        );


    if (
        !section ||
        !grid
    ) {
        return;
    }


    grid.innerHTML = "";


    /*
    =====================================================
    HIDE SECTION WHEN THERE ARE NO ARTICLES
    =====================================================
    */

    if (
        !Array.isArray(articles) ||
        articles.length === 0
    ) {

        section.style.display =
            "none";

        return;

    }


    /*
    =====================================================
    SHOW SECTION
    =====================================================
    */

    section.style.display =
        "block";


    /*
    =====================================================
    BUILD ARTICLE CARDS
    =====================================================
    */

    articles.forEach((article) => {

        if (!article || !article.slug) {
            return;
        }


        const card =
            document.createElement("article");

        card.className =
            "project-related-card";


        /*
        =================================================
        IMAGE
        =================================================
        */

        const imageWrap =
            document.createElement("div");

        imageWrap.className =
            "project-related-image-wrap";


        if (article.image) {

            const image =
                document.createElement("img");

            image.className =
                "project-related-image";

            image.src =
                article.image;

            image.alt =
                article.title || "Related article";

            image.loading =
                "lazy";

            image.decoding =
                "async";

            imageWrap.appendChild(
                image
            );

        } else {

            const noImage =
                document.createElement("div");

            noImage.className =
                "project-related-no-image";

            noImage.textContent =
                "Article";

            imageWrap.appendChild(
                noImage
            );

        }


        /*
        =================================================
        CONTENT
        =================================================
        */

        const cardContent =
            document.createElement("div");

        cardContent.className =
            "project-related-content";


        /*
        =================================================
        CATEGORY
        =================================================
        */

        const category =
            document.createElement("span");

        category.className =
            "project-related-category";

        category.textContent =
            formatArticleCategory(
                article.category
            );


        /*
        =================================================
        TITLE
        =================================================
        */

        const title =
            document.createElement("h3");

        title.className =
            "project-related-title";

        title.textContent =
            article.title || "Untitled Article";


        /*
        =================================================
        EXCERPT
        =================================================
        */

        const excerpt =
            document.createElement("p");

        excerpt.className =
            "project-related-excerpt";

        excerpt.textContent =
            article.excerpt ||
            "Read the full article for more insight.";


        /*
        =================================================
        META
        =================================================
        */

        const meta =
            document.createElement("div");

        meta.className =
            "project-related-meta";


        if (article.publishedAt) {

            const date =
                document.createElement("span");

            date.textContent =
                formatDate(
                    article.publishedAt
                );

            meta.appendChild(
                date
            );

        }


        if (
            article.readingTime &&
            Number(article.readingTime) > 0
        ) {

            const readingTime =
                document.createElement("span");

            readingTime.textContent =
                `${article.readingTime} min read`;

            meta.appendChild(
                readingTime
            );

        }


        /*
        =================================================
        ARTICLE LINK
        =================================================
        */

        const link =
            document.createElement("a");

        link.className =
            "project-related-link";

        link.href =
            `article.html?slug=${encodeURIComponent(
                article.slug
            )}`;

        link.textContent =
            "Read article →";


        /*
        =================================================
        ASSEMBLE CARD
        =================================================
        */

        cardContent.appendChild(
            category
        );

        cardContent.appendChild(
            title
        );

        cardContent.appendChild(
            excerpt
        );

        cardContent.appendChild(
            meta
        );

        cardContent.appendChild(
            link
        );


        card.appendChild(
            imageWrap
        );

        card.appendChild(
            cardContent
        );


        grid.appendChild(
            card
        );

    });

}


/*
=========================================================
ARTICLE CATEGORY LABEL
=========================================================
*/

function formatArticleCategory(category) {

    const labels = {

        "graphic-design":
            "GRAPHIC DESIGN",

        "ict-technology":
            "ICT & TECHNOLOGY",

        "education":
            "EDUCATION",

        "hardware":
            "HARDWARE",

        "web-digital":
            "WEB & DIGITAL",

        "personal-professional":
            "PERSONAL / PROFESSIONAL"

    };


    return (
        labels[category] ||
        category ||
        "ARTICLE"
    );

}


/*
=========================================================
PROJECT TYPE LABEL
=========================================================
*/

function formatProjectType(type) {

    const labels = {

        "brand-identity":
            "BRAND IDENTITY",

        "graphic-design":
            "GRAPHIC DESIGN",

        "web-development":
            "WEB DEVELOPMENT",

        "ict-technology":
            "ICT & TECHNOLOGY",

        "automation":
            "AUTOMATION",

        "photography-media":
            "PHOTOGRAPHY & MEDIA",

        "ui-ux":
            "UI / UX",

        "education":
            "EDUCATION",

        "other":
            "OTHER"

    };

    return labels[type] || "PROJECT";

}


/*
=========================================================
DATE FORMAT
=========================================================
*/

function formatDate(date) {

    if (!date) {
        return "—";
    }

    const formatted =
        new Date(date).toLocaleDateString(
            "en-US",
            {
                year: "numeric",
                month: "long",
                day: "numeric"
            }
        );

    return formatted;

}