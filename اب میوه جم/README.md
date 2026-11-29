# آب میوه جم

This standalone menu uses the «همه محصولات» sheet of the supplied workbook for
its product names, prices, and categories. The current photos are placeholders.

Run from this folder with Python 3.9 or newer.

```sh
python3 serve.py --port 8005
```

Open [the local menu](http://127.0.0.1:8005/). To host it elsewhere, use `public/`
as the document root of a dedicated static site. Keep directory listings off.

Open the [Menu Display Builder](http://127.0.0.1:8005/menu-display/) directly.
Saving remembers the settings in the current browser and creates
a shareable menu URL with the selected settings. The builder reads products and
prices from the standalone menu.
