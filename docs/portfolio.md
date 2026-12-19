# Interactive portfolio

The homepage on `personal_page` is a Persian portfolio with six projects per gallery page. The catalogue contains 18 destinations, including the Khanechin and Hoodie stores. Other menu routes keep their own styles and behavior.

## Update projects

`menu/portfolio.py` contains the project name, category, destination, portal color, introduction and three feature statements. Each project uses two actual screenshots under `menu/static/menu/portfolio/projects/`: `<slug>-desktop.jpg` (1365 × 900) and `<slug>-mobile.jpg` (390 × 844).

The server renders working live-site anchors, then `portfolio.js` enhances them with filtering, paging, CSS 3D chambers, GSAP/Draggable interactions and a native modal project reveal. Add a project with a unique slug and both screenshots. The total label uses the catalogue length. Update the existing catalogue and browser tests when the number of projects changes.

## Interaction

- Hover or keyboard focus raises the preview. A shaded, glowing orb appears while its scene intersects the middle 64% of the viewport and fades as scrolling carries it past. Scrolling and hovering keep the portal folded.
- The chamber has a recessed back, two side walls, a ceiling and a gridded floor, with a front rim to make its depth visible.
- Drag right toward the orb to unfold the full portal; release past the threshold to enter the project introduction. A cancelled or leftward drag returns the preview and folds the portal into its orb.
- Click/tap the orb, image or arrow button to unfold the portal before the preview falls in. A capture handler runs before Draggable so intercepted clicks cannot follow the fallback live-site link. Closing the introduction restores the resting orb.
- Chamber, preview and portal each have a separate perspective layer. The portal is painted last, above the other two objects, instead of competing with their 3D surfaces.
- The fall and zoom sequence runs at 2 times its original duration on desktop and 3.2 times on touch devices or narrow layouts (about 1.6 and 2.5 seconds before the introduction opens), half the previous duration.
- Vertical touch gestures continue to scroll the page.
- The reveal shows desktop/mobile screenshots, three features, a live-site link and a contextual WhatsApp link.
- Escape or the return button closes the reveal and restores focus.
- `#project-<slug>` links open that project's reveal directly.
- Reduced-motion preferences skip the suction/zoom transition. Without JavaScript, all project images remain direct links to their live sites.

Contact links currently use WhatsApp `+98 9194131050` and `tarokhh101@gmail.com`, as supplied by the owner. They are in `templates/pages/home.html`; the contextual WhatsApp message is in `portfolio.js`.

## Dependencies and validation

GSAP core and Draggable **3.15.0** are pinned and served from `menu/static/menu/vendor/gsap/`. Copyright notices and the official license link are retained. There is no browser CDN dependency or frontend build step.

Run `.venv/bin/python manage.py test` for existing Django checks. For local previews, set `DJANGO_DEBUG=1` and run `.venv/bin/python manage.py runserver 127.0.0.1:8763`. Browser checks should cover rightward drag, cancelled drag, tap, keyboard focus/escape, pagination/filtering, reduced motion, image loading and horizontal overflow at mobile widths.

The repeatable browser suite is `scripts/test_portfolio_browser.py`. Install Playwright in a development environment (`pip install playwright` and `playwright install chromium`), start the local server, then run `python scripts/test_portfolio_browser.py --base-url http://127.0.0.1:8763/`. It writes screenshots and a JSON report to `/tmp/portfolio-browser-checks`. `--output-dir` and `--browser-executable` can select another artifact directory or an existing Chromium binary.
