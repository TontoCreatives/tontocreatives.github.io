/* =========================================================
   TONTO CREATIVES — THEME
   Dark / light switch. Runs in the <head> so the right theme
   is set before the page paints (no flash).

   Order of preference:  the visitor's saved choice  ->
   their device setting  ->  dark.
========================================================= */

(function () {

    "use strict";

    var KEY = "tonto-theme";
    var root = document.documentElement;

    function saved() {

        try {

            var value = localStorage.getItem(KEY);

            return value === "light" || value === "dark" ? value : null;

        } catch (error) {

            return null;

        }

    }

    function system() {

        return window.matchMedia &&
            window.matchMedia("(prefers-color-scheme: light)").matches
            ? "light"
            : "dark";

    }

    function apply(theme) {

        root.setAttribute("data-theme", theme);

        var meta = document.querySelector('meta[name="theme-color"]');

        if (!meta) {

            meta = document.createElement("meta");
            meta.name = "theme-color";

            document.head.appendChild(meta);

        }

        meta.content = theme === "light" ? "#f4efe4" : "#090d10";

        var button = document.querySelector(".theme-toggle");

        if (button) {

            button.setAttribute(
                "aria-label",
                theme === "light"
                    ? "Switch to dark theme"
                    : "Switch to light theme"
            );

        }

    }

    apply(saved() || system());

    /* follow the device setting until the visitor chooses */
    if (window.matchMedia) {

        var query = window.matchMedia("(prefers-color-scheme: light)");

        var follow = function () {

            if (!saved()) {
                apply(system());
            }

        };

        if (query.addEventListener) {
            query.addEventListener("change", follow);
        } else if (query.addListener) {
            query.addListener(follow);
        }

    }

    function addButton() {

        if (document.querySelector(".theme-toggle")) {
            return;
        }

        var host =
            document.querySelector(".main-nav") ||
            document.querySelector(".nav-links");

        if (!host) {
            return;
        }

        var button = document.createElement("button");

        button.type = "button";
        button.className = "theme-toggle";

        button.innerHTML =
            '<svg class="icon-sun" viewBox="0 0 24 24" aria-hidden="true">' +
                '<circle cx="12" cy="12" r="4"></circle>' +
                '<path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"></path>' +
            '</svg>' +
            '<svg class="icon-moon" viewBox="0 0 24 24" aria-hidden="true">' +
                '<path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7z"></path>' +
            '</svg>';

        button.addEventListener("click", function () {

            var next =
                root.getAttribute("data-theme") === "light"
                    ? "dark"
                    : "light";

            root.classList.add("theme-changing");

            apply(next);

            try {
                localStorage.setItem(KEY, next);
            } catch (error) {
                /* storage can be blocked, the switch still works */
            }

            window.setTimeout(function () {
                root.classList.remove("theme-changing");
            }, 450);

        });

        host.appendChild(button);

        apply(root.getAttribute("data-theme") || "dark");

    }

    if (document.readyState === "loading") {

        document.addEventListener("DOMContentLoaded", addButton);

    } else {

        addButton();

    }

})();
