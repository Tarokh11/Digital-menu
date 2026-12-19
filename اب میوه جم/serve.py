import argparse
from functools import partial
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit


PUBLIC_DIR = Path(__file__).resolve().parent / "public"
ASSETS_DIR = PUBLIC_DIR / "assets"
STANDALONE_ASSETS_DIR = PUBLIC_DIR.parents[2] / "jam-menu" / "public" / "assets"
MENU_PAGES = {"/", "/menu-display/", "/menu-display/index.html", "/menu-copy/", "/menu-copy/index.html", "/menu-descriptions/", "/menu-descriptions/index.html", "/jam-hub/", "/jam-hub/index.html", "/menu-horizontal/", "/menu-horizontal/index.html", "/menu-popup/", "/menu-popup/index.html"}
MENU_PAGES.update(f"/menu-grid-{n}/{suffix}" for n in range(1, 5) for suffix in ("", "index.html"))
MENU_PAGES.update(f"/menu-descriptions-{n}/{suffix}" for n in (1, 2) for suffix in ("", "index.html"))
MENU_PAGES.update({"/menu-grid-2-photos/", "/menu-grid-2-photos/index.html"})
MENU_PAGES.update({"/menu-popup-photos/", "/menu-popup-photos/index.html"})

MENU_ALIASES = {
    "/classic/": "/",
    "/studio/": "/menu-copy/",
    "/details/": "/menu-descriptions/",
    "/horizontal/": "/menu-horizontal/",
    "/popup/": "/menu-popup/",
}
STANDALONE_ORDER_PAGES = {
    "/standalone/order/",
    "/standalone/orders/",
    "/standalone/order-photos/",
    "/standalone/order-photos-grid/",
    "/standalone/orders-photos/",
    "/standalone/order-photos-amber/",
    "/standalone/order-photos-amber-only/",
    "/standalone/order-photos-open-grid/",
    "/standalone/order-photos-open-grid-cream/",
    "/standalone/order-photos-open-grid-cream-only/",
    "/standalone/order-photos-open-grid-cream-3/",
    "/standalone/order-photos-open-grid-cream-categories/",
    "/standalone/order-photos-open-grid-cream-categories-all/",
}


class MenuHandler(SimpleHTTPRequestHandler):
    def translate_path(self, path):
        translated = Path(super().translate_path(path))
        local_mount = PUBLIC_DIR / "standalone" / "assets"
        if translated.is_relative_to(local_mount):
            return str(STANDALONE_ASSETS_DIR / translated.relative_to(local_mount))
        return str(translated)

    def end_headers(self):
        path = getattr(self, "path", "").partition("?")[0]
        if path in MENU_PAGES or path.endswith((".css", ".js")):
            self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def send_head(self):
        path = urlsplit(self.path).path
        if path in STANDALONE_ORDER_PAGES:
            self.send_response(HTTPStatus.TEMPORARY_REDIRECT)
            self.send_header("Location", "http://127.0.0.1:8007" + path.removeprefix("/standalone"))
            self.send_header("Content-Length", "0")
            self.end_headers()
            return None

        if path in MENU_ALIASES:
            self.send_response(HTTPStatus.TEMPORARY_REDIRECT)
            self.send_header("Location", urlsplit(self.path)._replace(
                scheme="", netloc="", path=MENU_ALIASES[path]
            ).geturl())
            self.send_header("Content-Length", "0")
            self.end_headers()
            return None

        if path in MENU_PAGES:
            return super().send_head()

        if path + "/" in MENU_PAGES:
            self.send_response(HTTPStatus.PERMANENT_REDIRECT)
            self.send_header("Location", urlsplit(self.path)._replace(scheme="", netloc="", path=path + "/").geturl())
            self.send_header("Content-Length", "0")
            self.end_headers()
            return None

        asset = Path(self.translate_path(self.path)).resolve()
        if path.startswith("/assets/") and asset.is_relative_to(ASSETS_DIR) and asset.is_file():
            return super().send_head()
        if path.startswith("/standalone/assets/") and asset.is_relative_to(STANDALONE_ASSETS_DIR) and asset.is_file():
            return super().send_head()

        self.send_error(HTTPStatus.NOT_FOUND)
        return None


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Serve the standalone Jam Juice menu locally.")
    parser.add_argument("--port", type=int, default=8005)
    args = parser.parse_args()
    handler = partial(MenuHandler, directory=PUBLIC_DIR)
    with ThreadingHTTPServer(("127.0.0.1", args.port), handler) as server:
        print(f"Jam Juice menu is available at http://127.0.0.1:{server.server_port}/", flush=True)
        server.serve_forever()
