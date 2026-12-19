from django.shortcuts import render

from .views_v2 import CATEGORY_ORDER, MENU_DATA


PHOTOS = {
    "شکلات": "products/chocolate-shake.png",
    "لوتوس": "lotus.png",
    "اورئو": "oreo.png",
    "موکا": "products/coffee-shake.png",
    "شکلاتی": "chocolate.png",
    "هات چاکلت": "chocolate.png",
}


def menu_v3(request):
    groups = []
    for category in CATEGORY_ORDER:
        items = []
        for product in MENU_DATA:
            if product["category"] != category:
                continue
            item = product.copy()
            if item["name"] in PHOTOS:
                item["image"] = "menu/assets/" + PHOTOS[item["name"]]
                item["photo"] = True
            elif category == "گرم و نوشیدنی":
                item["image"] = "menu/assets/hot-drink.svg"
            items.append(item)
        groups.append({
            "name": "نوشیدنی گرم" if category == "گرم و نوشیدنی" else category,
            "items": items,
        })
    return render(request, "menu/v3.html", {
        "shop_name": "ویتا | منوی آبمیوه و نوشیدنی",
        "page_description": "طعم‌های ویتا را با ترکیبات و قیمت ببینید و انتخاب کنید.",
        "menu_groups": groups,
        "theme_key": "vita-menu-v3-theme",
    })
