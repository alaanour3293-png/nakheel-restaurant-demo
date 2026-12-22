<div dir="rtl">

# مطعم النخيل — نموذج موقع مطعم: منيو بالأسعار والصور، توصيل واستلام، وطلب على واتساب

**النموذج المباشر:** https://nakheel-restaurant-demo.pages.dev

موقع مطعم فيه المنيو مقسّم أقسام، وكل طبق بسعره وصورته، وطلب أونلاين بيبعت رسالة واتساب فيها الطلب والمجموع، مع المواعيد والخريطة.

## إيه اللي جواه

- ١٨ صفحة: منيو كامل بأربعة أقسام، باني طلب، وصفحة تواصل وخريطة.
- توصيل أو استلام، ورسوم توصيل بتتحسب في الطلب.
- الطلب بيتبعت على واتساب برسالة فيها الأطباق والكميات والمجموع.
- مواعيد العمل، خريطة، عربي/إنجليزي، وخريطة موقع.

## فكرة الملف الواحد

كل النصوص والأسعار والصور والألوان ورقم الواتساب في ملف واحد: `site.config.js`.
الهيدر والفوتر وعنوان الصفحة وOpen Graph وخريطة الموقع في `engine/common.mjs`، و`build.mjs` بيولّد الصفحات من الإعداد.
يعني نسخة باسم عميل تاني = تعديل ملف واحد وإعادة بناء.

## التشغيل

```bash
node build.mjs
```

بيطلع الموقع كامل في مجلد `dist/` من غير أي مكتبات خارجية — Node بس.

النشر على Cloudflare Pages:

```bash
npx wrangler pages deploy dist --project-name nakheel-restaurant-demo
```

## صورة

![مطعم النخيل على الموبايل](preview.png)

</div>

---

## English

# Al Nakheel Restaurant — A restaurant site demo: menu with prices and photos, delivery and pickup, WhatsApp ordering

**Live demo:** https://nakheel-restaurant-demo.pages.dev

A restaurant site with the menu split into sections, every dish with its price and photo, and online ordering that sends the order and total to WhatsApp, with hours and a map.

### What is in it

- 18 pages: a full menu across four sections, an order builder, and a contact page with a map.
- Delivery or pickup, with the delivery fee calculated in the order.
- The order is sent to WhatsApp with dishes, quantities and the total.
- Opening hours, a map, Arabic/English, and a sitemap.

### The one-config-file idea

All copy, prices, photos, colours and the WhatsApp number live in one file: `site.config.js`.
The header, footer, page head, Open Graph and sitemap live in `engine/common.mjs`, and `build.mjs` generates the pages from the config.
A version under a different client's name means editing one file and rebuilding.

### Run it

```bash
node build.mjs
```

This writes the whole site into `dist/` with no dependencies beyond Node.

Deploy to Cloudflare Pages:

```bash
npx wrangler pages deploy dist --project-name nakheel-restaurant-demo
```

### Preview

![Al Nakheel Restaurant on a phone](preview.png)

---

Pages: ١٨ صفحة (٩ لكل لغة) · Arabic first with an English toggle · Built by [Alaa Ali](https://dr-alaa-ali.pages.dev)
