from django.http import Http404
from django.shortcuts import render
from django.templatetags.static import static

from menu.tulliana_data import TULLIANA_CATEGORIES, TULLIANA_MENU_DATA
from menu.portfolio import PORTFOLIO_V2, PROJECTS

MENU_DATA = [
    {"name": "سبز", "description": "اسفناج، سیب، کیوی و لیمو", "price": "۱۸۵", "category": "آبمیوه طبیعی", "image": "menu/assets/products/green-apple.png", "badge": "بدون شکر"},
    {"name": "پرتقال تازه", "description": "پرتقال تازه و یخ", "price": "۱۵۵", "category": "آبمیوه طبیعی", "image": "menu/assets/products/cantaloupe.png", "badge": "تازه"},
    {"name": "سیب و کرفس", "description": "سیب سبز، کرفس و لیمو", "price": "۱۷۵", "category": "آبمیوه طبیعی", "image": "menu/assets/products/kiwi.png"},
    {"name": "هویج و سیب", "description": "هویج تازه، سیب و زنجبیل", "price": "۱۶۵", "category": "آبمیوه طبیعی", "image": "menu/assets/products/grapefruit.png"},
    {"name": "تروپیکال", "description": "انبه، آناناس، موز و نارگیل", "price": "۱۹۵", "category": "اسموتی", "image": "menu/assets/products/mango.png", "badge": "محبوب"},
    {"name": "مانگو تانگو", "description": "انبه، موز و پرتقال", "price": "۱۹۵", "category": "اسموتی", "image": "menu/assets/products/cantaloupe-smoothie.png"},
    {"name": "بری میکس", "description": "توت‌فرنگی، بلوبری و تمشک", "price": "۲۱۵", "category": "اسموتی", "image": "menu/assets/products/blackberry-smoothie.png"},
    {"name": "پینک بری", "description": "توت‌فرنگی، موز و ماست", "price": "۲۰۵", "category": "اسموتی", "image": "menu/assets/products/pomegranate-smoothie.png", "badge": "جدید"},
    {"name": "شکلات", "description": "بستنی، شکلات، شیر و سس شکلات", "price": "۱۸۵", "category": "شیک", "image": "menu/assets/products/chocolate-shake.png", "badge": "پرفروش"},
    {"name": "لوتوس", "description": "بیسکویت و کرم لوتوس", "price": "۲۲۵", "category": "شیک", "image": "menu/assets/products/coffee-shake.png"},
    {"name": "اورئو", "description": "بیسکویت اورئو و بستنی وانیلی", "price": "۲۰۵", "category": "شیک", "image": "menu/assets/products/chocolate-shake.png"},
    {"name": "موکا", "description": "اسپرسو، بستنی و شکلات", "price": "۲۱۵", "category": "شیک", "image": "menu/assets/products/coffee-shake.png"},
    {"name": "آووکادو", "description": "آووکادو، شیر و عسل", "price": "۲۲۵", "category": "معجون", "image": "menu/assets/products/lemon-mint.png", "badge": "ویتامینی"},
    {"name": "معجون مخصوص", "description": "موز، خرما، گردو، عسل و بستنی", "price": "۲۵۵", "category": "معجون", "image": "menu/assets/products/green-apple.png", "badge": "کامل"},
    {"name": "شیرموز خرما", "description": "موز، شیر، خرما و دارچین", "price": "۱۸۵", "category": "معجون", "image": "menu/assets/products/cantaloupe-smoothie.png"},
    {"name": "انرژی پلاس", "description": "موز، کره بادام‌زمینی و پروتئین", "price": "۲۴۵", "category": "معجون", "image": "menu/assets/products/coffee-shake.png"},
    {"name": "توت‌فرنگی", "description": "توت‌فرنگی تازه و بستنی", "price": "۱۹۵", "category": "بستنی", "image": "menu/assets/products/pomegranate-smoothie.png", "badge": "میوه‌ای"},
    {"name": "زعفرانی", "description": "بستنی سنتی، زعفران و پسته", "price": "۱۸۵", "category": "بستنی", "image": "menu/assets/products/mango.png"},
    {"name": "شکلاتی", "description": "بستنی شکلاتی و تکه‌های شکلات", "price": "۱۹۵", "category": "بستنی", "image": "menu/assets/products/chocolate-shake.png"},
    {"name": "میکس مخصوص", "description": "سه اسکوپ از طعم‌های انتخابی", "price": "۲۱۵", "category": "بستنی", "image": "menu/assets/products/blackberry-smoothie.png"},
    {"name": "اسپرسو", "description": "دبل شات قهوه تازه", "price": "۹۵", "category": "گرم و نوشیدنی", "image": "menu/assets/products/coffee-shake.png", "badge": "کلاسیک"},
    {"name": "کاپوچینو", "description": "اسپرسو، شیر و فوم نرم", "price": "۱۴۵", "category": "گرم و نوشیدنی", "image": "menu/assets/products/coffee-shake.png"},
    {"name": "هات چاکلت", "description": "شکلات داغ و شیر", "price": "۱۵۵", "category": "گرم و نوشیدنی", "image": "menu/assets/products/chocolate-shake.png"},
    {"name": "ماسالا", "description": "چای ادویه‌ای، شیر و دارچین", "price": "۱۳۵", "category": "گرم و نوشیدنی", "image": "menu/assets/products/cantaloupe-smoothie.png"},
]

CATEGORY_ORDER = [
    "آبمیوه طبیعی",
    "اسموتی",
    "شیک",
    "معجون",
    "بستنی",
    "گرم و نوشیدنی",
]

SHOP_NAME = "آبمیوه‌فروشی"


def home(request):
    return render(request, "pages/home.html", {
        "shop_name": "Tarokh | طراحی و توسعهٔ وب",
        "page_description": "طراحی و توسعهٔ وب با تارخ؛ فروشگاه‌ها و منوها را تجربه کن و برای ساخت پروژهٔ خودت در تماس باش.",
        "projects": [
            {**project, "desktop_url": static(project["desktop"]), "mobile_url": static(project["mobile"])}
            for project in [*PROJECTS, PORTFOLIO_V2]
        ],
    })


MENU_LABELS = {
    "white": ("کافه وایت", "کافه و رستوران"),
    "vita-blue": ("ویتا آبی", "آبمیوه و اسموتی"),
    "pizza": ("پیتزا تولیانا", "پیتزا و پاستا"),
    "vita-local": ("آب میوه ویتا", "آبمیوه و بستنی"),
    "vita-v1": ("ویتا بری", "منوی تصویری نوشیدنی‌ها"),
    "vita-v2": ("ویتا ساده", "فهرست نوشیدنی‌ها"),
    "vita-v3": ("ویتا نعنایی", "نوشیدنی با سبد سفارش"),
    "vita-classic": ("ویتا کلاسیک", "آبمیوه و بستنی"),
    "vita-orange": ("ویتا پرتقالی", "آبمیوه با تم تیره"),
}


def digital_menus(request):
    menus = []
    for project in PROJECTS:
        if project["group"] == "menu":
            name, category = MENU_LABELS.get(project["slug"], (project["name"], project["category"]))
            menus.append({**project, "name": name, "category": category})
    last_positions = {"vita-classic": 1, "vita-orange": 2}
    menus.sort(key=lambda project: last_positions.get(project["slug"], 0))
    return render(request, "pages/digital_menus.html", {"projects": menus})


def home_v2(request, slug=None):
    projects = {project["slug"]: project for project in PROJECTS}
    context = {
        "shop_name": "تارخ | نمونه‌کارهای طراحی و توسعهٔ وب",
        "page_description": "نمونه‌کارهای تارخ در طراحی فروشگاه، منوی دیجیتال و سایت معرفی با پیش‌نمایش موبایل و دسکتاپ.",
        "projects": PROJECTS,
        "featured": [projects[key] for key in ("vita-blue", "hoodie", "nora")],
    }
    if slug:
        if slug not in projects:
            raise Http404
        project = projects[slug]
        sequence = PROJECTS
        if request.GET.get("group") == project["group"]:
            sequence = [item for item in PROJECTS if item["group"] == project["group"]]
        index = sequence.index(project)
        context.update({
            "shop_name": f'{project["name"]} | تارخ',
            "page_description": project["description"],
            "project": project,
            "previous": sequence[index - 1],
            "next": sequence[(index + 1) % len(sequence)],
            "has_neighbors": len(sequence) > 1,
        })
    return render(request, "pages/home_v2.html", context)


def menu(request):
    return _render_menu(
        request,
        MENU_DATA,
        CATEGORY_ORDER,
        {
            "shop_name": SHOP_NAME,
            "page_description": "منوی آبمیوه‌ها و نوشیدنی‌های تازه ویتا",
            "brand_label": "VITA",
            "menu_theme": "juice-menu",
            "other_menu_url": "tulliana_menu",
            "other_menu_label": "منوی فست‌فود تولیانا",
            "hero_line_one": "میوه‌های تازه",
            "hero_line_two": "حال خوب واقعی",
            "hero_benefits": [("✦", "خوشمزه"), ("◆", "سالم"), ("❧", "طبیعی")],
            "search_placeholder": "اسم یا ترکیبات رو جستجو کن...",
            "footer_kicker": "طعم خوبِ لحظه‌ها",
            "footer_line_one": "منتظرتیم،",
            "footer_line_two": "با یه",
            "footer_emphasis": "لیوان خنک.",
            "footer_note": "اطلاعات تماس و آدرس فروشگاه اینجا قرار می‌گیرد.",
        },
    )


def menu_new(request):
    category_notes = [
        "ترکیب‌های میوه‌ای، ساده و خنک",
        "میوه‌های رنگارنگ، با بافتی نرم",
        "بستنی، شیر و طعم‌های دوست‌داشتنی",
        "ترکیب‌های پرملات برای یک انتخاب متفاوت",
        "از طعم‌های میوه‌ای تا شکلات و زعفران",
        "قهوه، شکلات داغ و نوشیدنی‌های گرم",
    ]
    return render(request, "menu/new.html", {
        "shop_name": "VITA | یک لیوان حال خوب",
        "page_description": "منوی ویتا؛ آبمیوه، اسموتی، شیک و نوشیدنی‌های گرم با ترکیبات و قیمت هر نوشیدنی.",
        "menu_groups": [
            {
                "id": f"collection-{index + 1}",
                "name": category,
                "note": category_notes[index],
                "items": [item for item in MENU_DATA if item["category"] == category],
            }
            for index, category in enumerate(CATEGORY_ORDER)
        ],
    })


def tulliana_menu(request):
    return _render_menu(
        request,
        TULLIANA_MENU_DATA,
        TULLIANA_CATEGORIES,
        {
            "shop_name": "فست‌فود تولیانا",
            "page_description": "منوی فست‌فود تولیانا؛ پیتزا، پاستا، ساندویچ، نوشیدنی و دسر",
            "brand_label": "vite",
            "menu_theme": "tulliana-menu",
            "other_menu_url": "menu",
            "other_menu_label": "منوی آبمیوه ویتا",
            "hero_line_one": "یک انتخاب خوشمزه",
            "hero_line_two": "برای هر سلیقه",
            "hero_benefits": [("♨", "تازه و داغ"), ("✦", "مواد مرغوب"), ("♥", "تنوع بالا")],
            "search_placeholder": "پیتزا، پاستا یا غذای دلخواهت رو پیدا کن...",
            "footer_kicker": "خوشمزه‌تر کنار هم",
            "footer_line_one": "منتظرتیم،",
            "footer_line_two": "با یه",
            "footer_emphasis": "وعده خوشمزه.",
            "footer_note": "اطلاعات تماس و آدرس فست‌فود اینجا قرار می‌گیرد.",
        },
    )


def _render_menu(request, menu_items, categories, page_context):
    menu_groups = [
        {
            "name": category,
            "items": [item for item in menu_items if item["category"] == category],
        }
        for category in categories
    ]
    context = {
        **page_context,
        "categories": categories,
        "menu_groups": menu_groups,
        "menu_items": menu_items,
    }
    return render(
        request,
        "menu/index.html",
        context,
    )
