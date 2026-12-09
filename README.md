<!-- ./README.md -->

<p align="center">
  <img src="public/icon-192.png" width="112" height="112" alt="CapitalQuiz app icon" />
</p>

<h1 align="center">CapitalQuiz</h1>

<p align="center">
  <img src="https://img.shields.io/badge/version-2.1.0-007AFF" alt="Version 2.1.0" />
  <img src="https://img.shields.io/badge/Node.js-24%2B-5FA04E" alt="Node.js 24+" />
  <img src="https://img.shields.io/badge/React-18-61DAFB" alt="React 18" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6" alt="TypeScript 5" />
  <img src="https://img.shields.io/badge/Vite-7-646CFF" alt="Vite 7" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-3-06B6D4" alt="Tailwind CSS 3" />
  <img src="https://img.shields.io/badge/Capacitor-9-119EFF" alt="Capacitor 9" />
  <img src="https://img.shields.io/badge/countries-197-34C759" alt="197 country entries" />
</p>

## About

A Russian-language quiz about countries and capitals, with flag questions, continent selection, hints and local statistics.

| | |
| --- | --- |
| Version | 2.1.0 |
| Developer | Egor Urban |
| Platforms | Web, Android; web app on iOS |
| Interface language | Russian |

## Screenshots

<p align="center">
  <img src="assets/readme/menu.png" width="270" alt="Main menu with game modes and continent selection" />
  <img src="assets/readme/quiz.png" width="270" alt="Quiz screen with a flag, answer field and hints" />
</p>

## Countries

The bundled quiz contains **197 entries across six regions**. Coverage and accepted capitals are defined by [`src/data/countries.json`](src/data/countries.json), rather than by a live recognition or territory filter. The list includes **Vatican City, Palestine, Kosovo and Western Sahara**. Taiwan and dependent territories such as Greenland, Puerto Rico and Hong Kong are not separate quiz entries.

Each entry has one accepted capital from the database, including Ramallah for Palestine and El Aaiun for Western Sahara. Regional grouping also follows the database: Russia and Cyprus are in Europe; Turkey, Georgia, Armenia, Azerbaijan and Kazakhstan are in Asia. Server database updates may change the installed app's list. Names below match the Russian in-game labels.

<details>
<summary>Europe · 46</summary>

🇦🇹 Австрия · 🇦🇱 Албания · 🇦🇩 Андорра · 🇧🇾 Беларусь · 🇧🇪 Бельгия · 🇧🇬 Болгария · 🇧🇦 Босния и Герцеговина · 🇻🇦 Ватикан · 🇬🇧 Великобритания · 🇭🇺 Венгрия · 🇩🇪 Германия · 🇬🇷 Греция · 🇩🇰 Дания · 🇮🇪 Ирландия · 🇮🇸 Исландия · 🇪🇸 Испания · 🇮🇹 Италия · 🇨🇾 Кипр · 🇽🇰 Косово · 🇱🇻 Латвия · 🇱🇹 Литва · 🇱🇮 Лихтенштейн · 🇱🇺 Люксембург · 🇲🇹 Мальта · 🇲🇩 Молдова · 🇲🇨 Монако · 🇳🇱 Нидерланды · 🇳🇴 Норвегия · 🇵🇱 Польша · 🇵🇹 Португалия · 🇷🇺 Россия · 🇷🇴 Румыния · 🇸🇲 Сан-Марино · 🇲🇰 Северная Македония · 🇷🇸 Сербия · 🇸🇰 Словакия · 🇸🇮 Словения · 🇺🇦 Украина · 🇫🇮 Финляндия · 🇫🇷 Франция · 🇭🇷 Хорватия · 🇲🇪 Черногория · 🇨🇿 Чехия · 🇨🇭 Швейцария · 🇸🇪 Швеция · 🇪🇪 Эстония

</details>

<details>
<summary>Asia · 47</summary>

🇦🇿 Азербайджан · 🇦🇲 Армения · 🇦🇫 Афганистан · 🇧🇩 Бангладеш · 🇧🇭 Бахрейн · 🇧🇳 Бруней · 🇧🇹 Бутан · 🇹🇱 Восточный Тимор · 🇻🇳 Вьетнам · 🇬🇪 Грузия · 🇮🇱 Израиль · 🇮🇳 Индия · 🇮🇩 Индонезия · 🇯🇴 Иордания · 🇮🇶 Ирак · 🇮🇷 Иран · 🇾🇪 Йемен · 🇰🇿 Казахстан · 🇰🇭 Камбоджа · 🇶🇦 Катар · 🇨🇳 Китай · 🇰🇼 Кувейт · 🇰🇬 Кыргызстан · 🇱🇦 Лаос · 🇱🇧 Ливан · 🇲🇾 Малайзия · 🇲🇻 Мальдивы · 🇲🇳 Монголия · 🇲🇲 Мьянма · 🇳🇵 Непал · 🇦🇪 ОАЭ · 🇴🇲 Оман · 🇵🇰 Пакистан · 🇵🇸 Палестина · 🇸🇦 Саудовская Аравия · 🇰🇵 Северная Корея · 🇸🇬 Сингапур · 🇸🇾 Сирия · 🇹🇯 Таджикистан · 🇹🇭 Таиланд · 🇹🇲 Туркменистан · 🇹🇷 Турция · 🇺🇿 Узбекистан · 🇵🇭 Филиппины · 🇱🇰 Шри-Ланка · 🇰🇷 Южная Корея · 🇯🇵 Япония

</details>

<details>
<summary>Africa · 55</summary>

🇩🇿 Алжир · 🇦🇴 Ангола · 🇧🇯 Бенин · 🇧🇼 Ботсвана · 🇧🇫 Буркина-Фасо · 🇧🇮 Бурунди · 🇬🇦 Габон · 🇬🇲 Гамбия · 🇬🇭 Гана · 🇬🇳 Гвинея · 🇬🇼 Гвинея-Бисау · 🇨🇩 ДР Конго · 🇩🇯 Джибути · 🇪🇬 Египет · 🇿🇲 Замбия · 🇪🇭 Западная Сахара · 🇿🇼 Зимбабве · 🇨🇻 Кабо-Верде · 🇨🇲 Камерун · 🇰🇪 Кения · 🇰🇲 Коморы · 🇨🇬 Конго · 🇨🇮 Кот-д'Ивуар · 🇱🇸 Лесото · 🇱🇷 Либерия · 🇱🇾 Ливия · 🇲🇺 Маврикий · 🇲🇷 Мавритания · 🇲🇬 Мадагаскар · 🇲🇼 Малави · 🇲🇱 Мали · 🇲🇦 Марокко · 🇲🇿 Мозамбик · 🇳🇦 Намибия · 🇳🇪 Нигер · 🇳🇬 Нигерия · 🇷🇼 Руанда · 🇸🇹 Сан-Томе и Принсипи · 🇸🇨 Сейшелы · 🇸🇳 Сенегал · 🇸🇴 Сомали · 🇸🇩 Судан · 🇸🇱 Сьерра-Леоне · 🇹🇿 Танзания · 🇹🇬 Того · 🇹🇳 Тунис · 🇺🇬 Уганда · 🇨🇫 ЦАР · 🇹🇩 Чад · 🇬🇶 Экваториальная Гвинея · 🇪🇷 Эритрея · 🇸🇿 Эсватини · 🇪🇹 Эфиопия · 🇿🇦 ЮАР · 🇸🇸 Южный Судан

</details>

<details>
<summary>North America · 23</summary>

🇦🇬 Антигуа и Барбуда · 🇧🇸 Багамы · 🇧🇧 Барбадос · 🇧🇿 Белиз · 🇭🇹 Гаити · 🇬🇹 Гватемала · 🇭🇳 Гондурас · 🇬🇩 Гренада · 🇩🇲 Доминика · 🇩🇴 Доминиканская Республика · 🇨🇦 Канада · 🇨🇷 Коста-Рика · 🇨🇺 Куба · 🇲🇽 Мексика · 🇳🇮 Никарагуа · 🇵🇦 Панама · 🇺🇸 США · 🇸🇻 Сальвадор · 🇻🇨 Сент-Винсент и Гренадины · 🇰🇳 Сент-Китс и Невис · 🇱🇨 Сент-Люсия · 🇹🇹 Тринидад и Тобаго · 🇯🇲 Ямайка

</details>

<details>
<summary>South America · 12</summary>

🇦🇷 Аргентина · 🇧🇴 Боливия · 🇧🇷 Бразилия · 🇻🇪 Венесуэла · 🇬🇾 Гайана · 🇨🇴 Колумбия · 🇵🇾 Парагвай · 🇵🇪 Перу · 🇸🇷 Суринам · 🇺🇾 Уругвай · 🇨🇱 Чили · 🇪🇨 Эквадор

</details>

<details>
<summary>Oceania · 14</summary>

🇦🇺 Австралия · 🇻🇺 Вануату · 🇰🇮 Кирибати · 🇲🇭 Маршалловы Острова · 🇫🇲 Микронезия · 🇳🇷 Науру · 🇳🇿 Новая Зеландия · 🇵🇼 Палау · 🇵🇬 Папуа — Новая Гвинея · 🇼🇸 Самоа · 🇸🇧 Соломоновы Острова · 🇹🇴 Тонга · 🇹🇻 Тувалу · 🇫🇯 Фиджи

</details>

## Build and Run

**Web:** install Node.js 24+ and npm, then run:

```sh
npm start
```

Dependencies are installed automatically. The app builds and starts at `127.0.0.1:3000`. To change the address, use `HOST=127.0.0.1 PORT=8080 npm start`.

**Android:** also install JDK 21, Android SDK Platform 37 and Build Tools 37, and accept the SDK licenses. Use macOS/Linux, or WSL with Linux versions of the JDK and SDK.

1. Copy `config/build.example.json` to `config/build.local.json`.
2. Enter the JDK, SDK, signing key and signing settings paths. Paths may be absolute, start with `~/`, or be relative to the project root.
3. For an existing key, fill in signing settings using `native/android/signing.properties.example`. For a new key, run `npm run android:key` once. Keep the same signing key for app updates.
4. Set `update_server` to an HTTPS origin such as `https://example.com`. Leave it empty to disable network database updates on Android. Rebuild after changing this address.
5. Run `npm run android:build`. Signed APK/AAB files appear in `native/releases/`.

The first installation and Android build need access to npm, Gradle and Maven. Local configs, keys, dependencies and generated files are excluded from Git.

## Technical Details

**Stack:** React 18, TypeScript, Vite 7, Tailwind CSS 3, Capacitor 9, Framer Motion and Lucide. Exact dependency versions are recorded in `package-lock.json`.

**Data and storage:** the web server exposes a read-only country API. Android uses `update_server`; web uses its own origin. SHA-256 checks and schema validation verify downloaded data. Progress stays in browser storage, and the service worker caches the web app for offline use. Answers ignore case, extra spaces, dash variants, `е/ё` and `и/й`.

**Hosting:** build with a deployment account, then use `npm run serve` under a separate unprivileged account with read-only access to the code. Keep Node patched, use an HTTPS reverse proxy with request/connection limits, and firewall the Node port. The server applies CSP, file access restrictions and connection/time limits; these do not replace host isolation or DDoS protection. Do not expose the development server or place secrets in `public/`.

### Structure

| Path | Contents |
| --- | --- |
| `src/`, `public/` | App code, country database and public assets |
| `config/` | Build settings and local config template |
| `scripts/` | Web server, API, build and cleanup |
| `native/android/` | Android source and Gradle Wrapper |
| `assets/readme/` | README screenshots |
| `dist/`, `native/releases/` | Generated web and Android builds |
| `.local/` | Private keys and caches |

### Commands

Run commands from the project root. `npm start` and `npm run android:build` install dependencies automatically. Run `npm ci` before the other development commands.

| Command | Action |
| --- | --- |
| `npm start` / `./start.sh` | Install, build and start the web app |
| `npm run serve` | Serve the existing web build |
| `npm run dev` | Start development mode |
| `npm run check` | Check types |
| `npm run build` | Build the web app into `dist/` |
| `npm run preview` | Preview the web build |
| `npm run android:key` | Create a key and signing settings |
| `npm run android:build` | Build signed APK/AAB files |
| `npm run android:sync` | Build web and sync Android |
| `npm run android:open` | Open Android Studio |
| `npm run clean` | Remove dependencies, tests, caches and builds; keep source, Git, local configs and keys |


Артём Михайлович, привет