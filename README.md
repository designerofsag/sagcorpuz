# SAG Group — sayt (sagcorp.uz qayta dizayni)

Astro asosidagi statik sayt: 20 sahifa × 3 til (uz `/`, ru `/ru`, en `/en`) = 60 sahifa.

## Ishga tushirish
```
npm install
npm run dev      # http://localhost:4321
npm run build    # dist/ papkasiga tayyor sayt (+ rasmlar uchun srcset/width/height)
npm run preview
```

## Tuzilma
- `src/i18n/{uz,ru,en}.json` — barcha matnlar (asl saytdan 1:1). Matnni o'zgartirish uchun faqat shu fayllarni tahrirlang.
- `src/data/site.ts` — yo'nalishlar, kompaniyalar, logotiplar, rasm bog'lanishlari, sahifalar ro'yxati.
- `src/views/*.astro` — har bir sahifa; `src/components/` — header, footer, kartalar.
- `public/media/cms/` — asl saytdan olingan va webp ga optimallashtirilgan rasmlar (`npm run media` qayta yaratadi, manba: `_source/raw/`).
- `_source/*.txt` — asl saytning har bir sahifasidan ajratilgan matn (solishtirish uchun).

## Mijozdan kerak bo'ladigan narsalar
- Kompaniyalarning veb-sayt manzillari ("Veb-sayt" yozuvlari hozir havolasiz) — `src/components/CompanyCard.astro`.
- Siyosatlar PDF fayllari — `src/views/Policies.astro`.
- Rezyume formasi uchun backend manzili — `src/views/Career.astro` (`action="#"`).
- "Zavod 1.7" va SAG25 videolari, yo'nalishlar uchun mahsulot rasmlari va matnlari, yangiliklar.
