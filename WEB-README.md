# Náš byt

GitHub Pages nasazuje z větve main pouze zašifrovaný index.html. Před sestavením nastavte v prostředí BYT_PASSWORD a spusťte `node build-site.cjs`. Po sestavení proměnnou odstraňte. Při každém sestavení vznikne nový náhodný salt a IV. Stránka používá Web Crypto (PBKDF2-SHA256, AES-256-GCM). Vyžaduje HTTPS nebo místní soubor v podporovaném prohlížeči.

Tato ochrana platí pro export stránky. Veřejný repozitář obsahuje původní model, úpravy i historii. Pro soukromí zdrojů je třeba změnit jejich dostupnost. Heslo lze zkoušet offline.

## Úpravy

- apartment-model.json a model-updates.cjs tvoří výchozí podklad.
- interior.cjs upravuje nábytek, rolety, klimatizaci a body instalací podle návrhu bytu.
- apartment-viewer.html, room-adapter.js a build-site.cjs zajišťují vykreslení a samostatné místnosti.
- site-shell.html, site.css a site-app.js obsahují ovládání. lock.html a protect.cjs zajišťují zamknutí exportu.
- `node check-site.cjs` potřebuje @napi-rs/canvas. Kontroluje model v paměti ve dvou velikostech. Před publikováním otestujte také otevření index.html v prohlížeči.

Ovládání: tažení otáčí, pravé tlačítko nebo Shift + tažení posouvá, kolečko přibližuje ke kurzoru, dvojklik vrací výchozí pohled. Na dotyku dva prsty posouvají a přibližují. Klávesy [ a ] přepínají místnosti, F celou obrazovku, ? nápovědu (zobrazí se i při první návštěvě).

Přímé odkazy používají #all, #living, #office, #children, #bedroom, #bath, #wc, #wardrobe, #hall a #balcony.

Rozměry, vybavení a technické body jsou orientační. Trasa odsávání a přívody k ostrůvku nejsou navrženy. U klimatizace jsou zakresleny jen kastlíky. Pec na zasklené lodžii je zobrazena pouze pro uložení.