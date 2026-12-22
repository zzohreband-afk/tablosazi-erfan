راهنمای سایت تابلوسازی عرفان محمدی

سایت شامل صفحه اصلی فارسی و واکنش‌گرا، خدمات، نمونه‌کارها، مراحل همکاری، شماره تماس و صفحه مدیریت /admin/ است.

توجه: پنل مدیریت واقعی با آپلود ساده Static Assets فعال نمی‌شود. برای آن Cloudflare Pages Functions به همراه D1 و R2 لازم است.

راه‌اندازی پنل:
۱) در Cloudflare یک D1 Database با نام tablosazi-erfan-db بسازید.
۲) محتوای schema.sql را در D1 Console اجرا کنید.
۳) یک R2 bucket با نام tablosazi-erfan-images بسازید.
۴) شناسه واقعی دیتابیس را در wrangler.toml جایگزین REPLACE-WITH-YOUR-REAL-D1-DATABASE-ID کنید.
۵) پروژه را با Git یا Wrangler به Cloudflare Pages منتشر کنید؛ پوشه functions باید در خروجی پروژه باقی بماند.
۶) در تنظیمات Pages، D1 binding با نام DB و R2 binding با نام IMAGES اضافه کنید.
۷) یک Secret با نام ADMIN_PASSWORD و رمز قوی تعریف کنید.
۸) پس از Deploy، برای مدیریت به /admin/ بروید. با همان رمز وارد شوید.

انتشار با Upload assets ساده، فقط نسخه استاتیک سایت را بالا می‌آورد و API/پنل کار نمی‌کند.
شماره تماس: ۰۹۱۲۳۹۶۴۹۷۷
لینک تماس: tel:09123964977
تصاویر نمونه‌کار اولیه نمایشی‌اند؛ تصاویر واقعی را پس از راه‌اندازی پنل بارگذاری کنید.
دامنه اختصاصی را بعداً از بخش Custom domains در Cloudflare Pages متصل کنید.
