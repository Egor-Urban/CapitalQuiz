<!-- ./README.md -->

# CapitalQuiz

## Metadata

A Russian-language quiz about countries and capitals.

- **Version:** 2.1.0.
- **Developer:** Egor Urban

## Information

The main version runs in a browser. Android uses the same web app through Capacitor; iOS uses the web app. Progress is saved locally. The country database is updated through the web server API. Android uses the server set in the local config's `update_server` field; the web app uses its own server.

To start the web app, download the project and run `npm start`. Dependencies are installed automatically, then the app is built and served on port 3000. To change the address, use `HOST=127.0.0.1 PORT=8080 npm start`. For public hosting, use HTTPS through a reverse proxy.

For Android, copy `config/build.example.json` to `config/build.local.json` and enter the paths to your JDK, SDK, key and signing settings. Paths may be absolute, start with `~/`, or be relative to the project root. For an existing key, fill in the signing settings using `native/android/signing.properties.example`; to create a new key, run `npm run android:key`. Set `update_server` to the update server's HTTPS address without a path, for example `https://example.com`. An empty value disables network updates on Android; the bundled database remains available. The address is included in the app at build time, so rebuild after changing it. Then run `npm run android:build`.

## Project Structure

| Path | Contents |
| --- | --- |
| `src/` | App code and country database |
| `public/` | Icons and other assets |
| `config/` | Build settings and local config template |
| `scripts/` | Web server, API, build and cleanup scripts |
| `native/android/` | Android source and Gradle Wrapper |
| `native/releases/` | Built APK and AAB files |
| `dist/` | Web build |
| `.local/` | Local keys and caches |

## Dependencies

- **Web:** Node.js 24+ and npm.
- **Android:** also requires JDK 21, Android SDK Platform 37, Build Tools 37 and accepted SDK licenses. The build targets macOS/Linux; on Windows, use WSL with Linux versions of the JDK and SDK.
- **Stack:** React 18, TypeScript, Vite, Tailwind CSS, Capacitor 9 and Framer Motion. See `package.json` and `package-lock.json` for the full list and versions.

The initial installation and Android build need access to npm, Gradle and Maven.

## Commands

Run commands from the project root. `npm start` and `npm run android:build` install dependencies automatically. Run `npm ci` before using the other development commands.

| Command | Action |
| --- | --- |
| `npm start` | Install dependencies, build and start the web server |
| `./start.sh` | Start the web app through Bash |
| `npm run dev` | Start development mode |
| `npm run check` | Check types |
| `npm run build` | Build the web app into `dist/` |
| `npm run preview` | Preview the web build |
| `npm run android:key` | Create a new key and signing settings |
| `npm run android:build` | Build signed APK/AAB files into `native/releases/` |
| `npm run android:sync` | Build the web app and sync Android |
| `npm run android:open` | Open the Android project in Android Studio |
| `npm run clean` | Remove dependencies, tests, caches and build outputs while keeping source files, Git, local configs and keys |
