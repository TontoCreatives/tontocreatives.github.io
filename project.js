document.addEventListener("DOMContentLoaded", async () => {

    // ============================================================
    // DOM ELEMENTS
    // ============================================================

    const loading =
        document.getElementById("project-loading");

    const content =
        document.getElementById("project-content");

    const error =
        document.getElementById("project-error");


    // ============================================================
    // SANITY CONFIG
    // ============================================================

    const SANITY_PROJECT_ID =
        "6mgp6u1k";

    const SANITY_DATASET =
        "production";

    const SANITY_API_VERSION =
        "v2025-05-01";

    const SANITY_API_URL =
        `https://${SANITY_PROJECT_ID}.api.sanity.io/${SANITY_API_VERSION}/data/query/${SANITY_DATASET}`;


    // ============================================================
    // GET PROJECT SLUG
    // ============================================================

    const params =
        new URLSearchParams(window.location.search);

    const slug =
        params.get("slug");

    console.log(
        "Loading project with slug:",
        slug
    );


    // ============================================================
    // CHECK SLUG
    // ============================================================

    if (!slug) {

        showError(
            "No project was specified."
        );

        return;
    }


    // ============================================================
    // SANITY QUERY
    // ============================================================

    const query = `
        *[
            _type == "project" &&
            slug.current == $slug &&
            !(_id in path("drafts.**"))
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
                "url": image.asset->url,
                "alt": alt,
                "caption": caption
            },

            projectVideo,

            projectUrl,

            featured,

            tags,

            seoTitle,

            seoDescription,

            "seoImageUrl": seoImage.asset->url,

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


    // ============================================================
    // LOAD PROJECT
    // ============================================================

    try {

        console.log(
            "Sending project request to Sanity..."
        );


        const response =
            await fetch(
                SANITY_API_URL,
                {
                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body: JSON.stringify({
                        query: query,

                        params: {
                            slug: slug
                        }
                    })
                }
            );


        console.log(
            "Sanity response status:",
            response.status
        );


        if (!response.ok) {

            let details = "";

            try {

                details =
                    await response.text();

            } catch (readError) {

                details =
                    "Unable to read Sanity error response.";
            }


            console.error(
                "Sanity API error:",
                details
            );


            throw new Error(
                `Sanity request failed: HTTP ${response.status}`
            );
        }


        const data =
            await response.json();


        console.log(
            "Sanity project response:",
            data
        );


        const project =
            data.result;


        // ========================================================
        // PROJECT NOT FOUND
        // ========================================================

        if (!project) {

            showError(
                `We couldn't find a published project with the slug "${slug}".`
            );

            return;
        }


        // ========================================================
        // DEBUG INFORMATION
        // ========================================================

        console.log(
            "Project loaded successfully:",
            project
        );

        console.log(
            "Cover image URL:",
            project.coverImageUrl
        );

        console.log(
            "Gallery:",
            project.gallery
        );


        // ========================================================
        // RENDER PROJECT
        // ========================================================

        renderProject(project);


    } catch (err) {

        console.error(
            "Unable to load project from Sanity:",
            err
        );


        showError(
            "We couldn't load this project right now. Please try again."
        );
    }


    // ============================================================
    // SHOW ERROR
    // ============================================================

    function showError(message) {

        if (loading) {

            loading.style.display =
                "none";
        }


        if (content) {

            content.style.display =
                "none";
        }


        if (error) {

            error.style.display =
                "block";


            const paragraph =
                error.querySelector("p");


            if (paragraph) {

                paragraph.textContent =
                    message;

            } else {

                error.innerHTML = `

                    <h2>
                        Project unavailable
                    </h2>

                    <p>
                        ${escapeHtml(message)}
                    </p>

                    <a href="index.html#work">
                        Return to projects
                    </a>

                `;
            }
        }
    }


    // ============================================================
    // RENDER PROJECT
    // ============================================================

    function renderProject(project) {

        // --------------------------------------------------------
        // SHOW CONTENT
        // --------------------------------------------------------

        if (loading) {

            loading.style.display =
                "none";
        }


        if (error) {

            error.style.display =
                "none";
        }


        if (content) {

            content.style.display =
                "block";
        }


        // --------------------------------------------------------
        // PAGE TITLE
        // --------------------------------------------------------

        document.title =
            `${project.title || "Project"} | Tonto Creatives`;


        // --------------------------------------------------------
        // SEO
        // --------------------------------------------------------

        updateMetaDescription(
            project.seoDescription ||
            project.shortDescription ||
            ""
        );


        updateMetaImage(
            project.seoImageUrl ||
            project.coverImageUrl ||
            ""
        );


        // --------------------------------------------------------
        // CATEGORY
        // --------------------------------------------------------

        setText(
            "project-category",
            formatProjectType(
                project.projectType
            )
        );


        // --------------------------------------------------------
        // TITLE
        // --------------------------------------------------------

        setText(
            "project-title",
            project.title || ""
        );


        // --------------------------------------------------------
        // DESCRIPTION
        // --------------------------------------------------------

        setText(
            "project-description",
            project.shortDescription || ""
        );


        // --------------------------------------------------------
        // COVER IMAGE
        // --------------------------------------------------------

        renderCoverImage(
            project.coverImageUrl,
            project.title
        );


        // --------------------------------------------------------
        // META
        // --------------------------------------------------------

        setText(
            "project-client",
            project.client || "—"
        );


        setText(
            "project-date",
            formatDate(project.date)
        );


        renderList(
            "project-services",
            project.services
        );


        renderList(
            "project-tools",
            project.tools
        );


        // --------------------------------------------------------
        // PROJECT STORY
        // --------------------------------------------------------

        renderRichText(
            "project-challenge",
            project.challenge
        );


        renderRichText(
            "project-process",
            project.process
        );


        renderRichText(
            "project-solution",
            project.solution
        );


        renderRichText(
            "project-results",
            project.results
        );


        // --------------------------------------------------------
        // GALLERY
        // --------------------------------------------------------

        renderGallery(
            project.gallery
        );


        // --------------------------------------------------------
        // VIDEO
        // --------------------------------------------------------

        renderVideo(
            project.projectVideo
        );


        // --------------------------------------------------------
        // PROJECT URL
        // --------------------------------------------------------

        renderProjectLink(
            project.projectUrl
        );


        // --------------------------------------------------------
        // TAGS
        // --------------------------------------------------------

        renderTags(
            project.tags
        );


        // --------------------------------------------------------
        // RELATED ARTICLES
        // --------------------------------------------------------

        renderRelatedArticles(
            project.relatedArticles
        );
    }


    // ============================================================
    // COVER IMAGE
    // ============================================================

    function renderCoverImage(
        imageUrl,
        title
    ) {

        const image =
            document.getElementById(
                "project-cover"
            );


        if (!image) {

            console.warn(
                "Project cover image element not found."
            );

            return;
        }


        if (!imageUrl) {

            console.warn(
                "No cover image URL returned by Sanity."
            );


            image.style.display =
                "none";


            return;
        }


        image.src =
            imageUrl;


        image.alt =
            title
                ? `${title} project`
                : "Project cover";


        image.loading =
            "eager";


        image.decoding =
            "async";


        image.style.display =
            "block";


        image.onload = () => {

            console.log(
                "Project cover image loaded successfully."
            );
        };


        image.onerror = () => {

            console.error(
                "Project cover image failed to load:",
                imageUrl
            );
        };
    }


    // ============================================================
    // SIMPLE TEXT
    // ============================================================

    function setText(
        id,
        value
    ) {

        const element =
            document.getElementById(id);


        if (!element) {
            return;
        }


        element.textContent =
            value || "";
    }


    // ============================================================
    // SPLIT COMMA-SEPARATED ITEMS
    // Lets Sanity entries like "Poster Design, Typography" become
    // separate items, while still working with one-item-per-entry.
    // ============================================================

    function splitItems(items) {

        if (!Array.isArray(items)) {
            return [];
        }

        return items
            .flatMap(item =>
                typeof item === "string"
                    ? item.split(",")
                    : []
            )
            .map(item => item.trim())
            .filter(Boolean);
    }


    // ============================================================
    // LIST RENDERER
    // ============================================================

    function renderList(
        id,
        items
    ) {

        const element =
            document.getElementById(id);


        if (!element) {
            return;
        }


        element.innerHTML =
            "";


        items =
            splitItems(items);


        if (items.length === 0) {

            element.textContent =
                "—";

            return;
        }


        element.textContent =
            items.join(", ");
    }


    // ============================================================
    // RICH TEXT
    // ============================================================

    function renderRichText(
        id,
        value
    ) {

        const element =
            document.getElementById(id);


        if (!element) {
            return;
        }


        element.innerHTML =
            "";


        if (!value) {

            element.textContent =
                "No information provided yet.";

            return;
        }


        // --------------------------------------------------------
        // Array / Portable Text
        // --------------------------------------------------------

        if (Array.isArray(value)) {

            value.forEach(
                block => {

                    // Plain string
                    if (
                        typeof block ===
                        "string"
                    ) {

                        const paragraph =
                            document.createElement(
                                "p"
                            );


                        paragraph.textContent =
                            block;


                        element.appendChild(
                            paragraph
                        );


                        return;
                    }


                    // Portable Text block
                    if (
                        block &&
                        block._type ===
                            "block" &&
                        Array.isArray(
                            block.children
                        )
                    ) {

                        const paragraph =
                            document.createElement(
                                "p"
                            );


                        block.children.forEach(
                            child => {

                                if (
                                    !child ||
                                    !child.text
                                ) {
                                    return;
                                }


                                const span =
                                    document.createElement(
                                        "span"
                                    );


                                span.textContent =
                                    child.text;


                                paragraph.appendChild(
                                    span
                                );
                            }
                        );


                        if (
                            paragraph.textContent.trim()
                        ) {

                            element.appendChild(
                                paragraph
                            );
                        }
                    }
                }
            );


            return;
        }


        // --------------------------------------------------------
        // Plain text
        // --------------------------------------------------------

        const paragraphs =
            String(value)
                .split(/\n+/)
                .map(
                    text =>
                        text.trim()
                )
                .filter(Boolean);


        paragraphs.forEach(
            text => {

                const paragraph =
                    document.createElement(
                        "p"
                    );


                paragraph.textContent =
                    text;


                element.appendChild(
                    paragraph
                );
            }
        );
    }


    // ============================================================
    // GALLERY
    // ============================================================

    function renderGallery(
        gallery
    ) {

        const grid =
            document.getElementById(
                "project-gallery"
            );


        if (!grid) {

            console.warn(
                "Project gallery element not found."
            );

            return;
        }


        grid.innerHTML =
            "";


        // --------------------------------------------------------
        // No gallery
        // --------------------------------------------------------

        if (
            !Array.isArray(gallery) ||
            gallery.length === 0
        ) {

            grid.innerHTML = `
                <p class="project-gallery-empty">
                    No additional project images yet.
                </p>
            `;

            return;
        }


        let renderedImages =
            0;


        // --------------------------------------------------------
        // Render each image
        // --------------------------------------------------------

        gallery.forEach(
            (image, index) => {

                if (
                    !image ||
                    !image.url
                ) {

                    console.warn(
                        `Gallery item ${index + 1} has no image URL:`,
                        image
                    );

                    return;
                }


                // ------------------------------------------------
                // Figure
                // ------------------------------------------------

                const figure =
                    document.createElement(
                        "figure"
                    );


                figure.className =
                    "project-gallery-item";


                // ------------------------------------------------
                // Image
                // ------------------------------------------------

                const imageElement =
                    document.createElement(
                        "img"
                    );


                imageElement.src =
                    image.url;


                imageElement.alt =
                    image.alt ||
                    `Project image ${index + 1}`;


                imageElement.loading =
                    index < 2
                        ? "eager"
                        : "lazy";


                imageElement.decoding =
                    "async";


                // ------------------------------------------------
                // Image debugging
                // ------------------------------------------------

                imageElement.addEventListener(
                    "load",
                    () => {

                        console.log(
                            `Gallery image ${index + 1} loaded successfully.`
                        );
                    }
                );


                imageElement.addEventListener(
                    "error",
                    () => {

                        console.error(
                            `Gallery image ${index + 1} failed to load:`,
                            image.url
                        );
                    }
                );


                figure.appendChild(
                    imageElement
                );


                // ------------------------------------------------
                // Caption
                // ------------------------------------------------

                if (image.caption) {

                    const caption =
                        document.createElement(
                            "figcaption"
                        );


                    caption.textContent =
                        image.caption;


                    figure.appendChild(
                        caption
                    );
                }


                // ------------------------------------------------
                // Add to gallery
                // ------------------------------------------------

                grid.appendChild(
                    figure
                );


                renderedImages++;
            }
        );


        // --------------------------------------------------------
        // No usable images
        // --------------------------------------------------------

        if (
            renderedImages === 0
        ) {

            grid.innerHTML = `
                <p class="project-gallery-empty">
                    The gallery contains images, but they could not be loaded.
                </p>
            `;

            console.warn(
                "Gallery data was returned, but no usable image URLs were found:",
                gallery
            );
        }
    }


    // ============================================================
    // VIDEO
    // ============================================================

    function renderVideo(
        video
    ) {

        const existingVideo =
            document.getElementById(
                "project-video"
            );


        if (!existingVideo) {
            return;
        }


        existingVideo.innerHTML =
            "";


        if (!video) {

            existingVideo.style.display =
                "none";

            return;
        }


        let videoUrl =
            "";


        if (
            typeof video ===
            "string"
        ) {

            videoUrl =
                video;

        } else if (
            video.url
        ) {

            videoUrl =
                video.url;

        } else if (
            video.asset &&
            video.asset.url
        ) {

            videoUrl =
                video.asset.url;
        }


        if (!videoUrl) {

            existingVideo.style.display =
                "none";

            return;
        }


        existingVideo.style.display =
            "block";


        const videoElement =
            document.createElement(
                "video"
            );


        videoElement.controls =
            true;


        videoElement.playsInline =
            true;


        videoElement.preload =
            "metadata";


        videoElement.src =
            videoUrl;


        existingVideo.appendChild(
            videoElement
        );
    }


    // ============================================================
    // PROJECT LINK
    // ============================================================

    function renderProjectLink(
        url
    ) {

        const container =
            document.getElementById(
                "project-link-container"
            );


        const link =
            document.getElementById(
                "project-link"
            );


        if (
            !container ||
            !link
        ) {
            return;
        }


        if (!url) {

            container.style.display =
                "none";

            return;
        }


        container.style.display =
            "block";


        link.href =
            url;


        link.target =
            "_blank";


        link.rel =
            "noopener noreferrer";
    }


    // ============================================================
    // TAGS
    // ============================================================

    function renderTags(
        tags
    ) {

        const container =
            document.getElementById(
                "project-tags"
            );


        if (!container) {
            return;
        }


        container.innerHTML =
            "";


        tags =
            splitItems(tags);


        if (tags.length === 0) {
            return;
        }


        tags.forEach(
            tag => {

                if (!tag) {
                    return;
                }


                const span =
                    document.createElement(
                        "span"
                    );


                span.className =
                    "project-tag";


                span.textContent =
                    tag;


                container.appendChild(
                    span
                );
            }
        );
    }


    // ============================================================
    // RELATED ARTICLES
    // ============================================================

    function renderRelatedArticles(
        articles
    ) {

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


        grid.innerHTML =
            "";


        if (
            !Array.isArray(articles) ||
            articles.length === 0
        ) {

            section.style.display =
                "none";

            return;
        }


        section.style.display =
            "block";


        articles.forEach(
            article => {

                if (!article) {
                    return;
                }


                const card =
                    document.createElement(
                        "article"
                    );


                card.className =
                    "project-related-card";


                // ------------------------------------------------
                // IMAGE
                // ------------------------------------------------

                const imageWrap =
                    document.createElement(
                        "div"
                    );


                imageWrap.className =
                    "project-related-image-wrap";


                if (article.image) {

                    const image =
                        document.createElement(
                            "img"
                        );


                    image.className =
                        "project-related-image";


                    image.src =
                        article.image;


                    image.alt =
                        article.title ||
                        "Article image";


                    image.loading =
                        "lazy";


                    image.decoding =
                        "async";


                    imageWrap.appendChild(
                        image
                    );

                } else {

                    const noImage =
                        document.createElement(
                            "div"
                        );


                    noImage.className =
                        "project-related-no-image";


                    noImage.textContent =
                        "Article";


                    imageWrap.appendChild(
                        noImage
                    );
                }


                card.appendChild(
                    imageWrap
                );


                // ------------------------------------------------
                // CONTENT
                // ------------------------------------------------

                const body =
                    document.createElement(
                        "div"
                    );


                body.className =
                    "project-related-content";


                // Category

                if (article.category) {

                    const category =
                        document.createElement(
                            "div"
                        );


                    category.className =
                        "project-related-category";


                    category.textContent =
                        formatArticleCategory(
                            article.category
                        );


                    body.appendChild(
                        category
                    );
                }


                // Title

                const title =
                    document.createElement(
                        "h3"
                    );


                title.className =
                    "project-related-title";


                const titleLink =
                    document.createElement(
                        "a"
                    );


                titleLink.href =
                    `article.html?slug=${encodeURIComponent(
                        article.slug || ""
                    )}`;


                titleLink.textContent =
                    article.title ||
                    "Untitled article";


                titleLink.style.color =
                    "inherit";


                titleLink.style.textDecoration =
                    "none";


                title.appendChild(
                    titleLink
                );


                body.appendChild(
                    title
                );


                // Excerpt

                if (article.excerpt) {

                    const excerpt =
                        document.createElement(
                            "p"
                        );


                    excerpt.className =
                        "project-related-excerpt";


                    excerpt.textContent =
                        article.excerpt;


                    body.appendChild(
                        excerpt
                    );
                }


                // Meta

                const meta =
                    document.createElement(
                        "div"
                    );


                meta.className =
                    "project-related-meta";


                const date =
                    formatDate(
                        article.publishedAt
                    );


                const readingTime =
                    article.readingTime
                        ? `${article.readingTime} min read`
                        : "";


                const metaParts =
                    [
                        date,
                        readingTime
                    ].filter(Boolean);


                meta.textContent =
                    metaParts.join(" • ");


                body.appendChild(
                    meta
                );


                // Read link

                const readLink =
                    document.createElement(
                        "a"
                    );


                readLink.className =
                    "project-related-link";


                readLink.href =
                    `article.html?slug=${encodeURIComponent(
                        article.slug || ""
                    )}`;


                readLink.textContent =
                    "Read article →";


                body.appendChild(
                    readLink
                );


                card.appendChild(
                    body
                );


                grid.appendChild(
                    card
                );
            }
        );
    }


    // ============================================================
    // FORMAT ARTICLE CATEGORY
    // ============================================================

    function formatArticleCategory(
        category
    ) {

        if (!category) {
            return "";
        }


        return String(category)
            .replace(
                /[-_]/g,
                " "
            )
            .replace(
                /\b\w/g,
                char =>
                    char.toUpperCase()
            );
    }


    // ============================================================
    // FORMAT PROJECT TYPE
    // ============================================================

    function formatProjectType(
        type
    ) {

        if (!type) {
            return "";
        }


        return String(type)
            .replace(
                /[-_]/g,
                " "
            )
            .replace(
                /\b\w/g,
                char =>
                    char.toUpperCase()
            );
    }


    // ============================================================
    // FORMAT DATE
    // ============================================================

    function formatDate(
        date
    ) {

        if (!date) {
            return "—";
        }


        const parsed =
            new Date(date);


        if (
            Number.isNaN(
                parsed.getTime()
            )
        ) {

            return date;
        }


        return parsed.toLocaleDateString(
            "en-GB",
            {
                day: "numeric",
                month: "long",
                year: "numeric"
            }
        );
    }


    // ============================================================
    // META DESCRIPTION
    // ============================================================

    function updateMetaDescription(
        description
    ) {

        if (!description) {
            return;
        }


        let meta =
            document.querySelector(
                'meta[name="description"]'
            );


        if (!meta) {

            meta =
                document.createElement(
                    "meta"
                );


            meta.name =
                "description";


            document.head.appendChild(
                meta
            );
        }


        meta.content =
            description;
    }


    // ============================================================
    // OPEN GRAPH IMAGE
    // ============================================================

    function updateMetaImage(
        imageUrl
    ) {

        if (!imageUrl) {
            return;
        }


        let meta =
            document.querySelector(
                'meta[property="og:image"]'
            );


        if (!meta) {

            meta =
                document.createElement(
                    "meta"
                );


            meta.setAttribute(
                "property",
                "og:image"
            );


            document.head.appendChild(
                meta
            );
        }


        meta.content =
            imageUrl;
    }


    // ============================================================
    // ESCAPE HTML
    // ============================================================

    function escapeHtml(
        value
    ) {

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

});