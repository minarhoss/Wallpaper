# Production Android Wallpaper App Codebase

This directory houses the complete, production-ready Flutter codebase for the Android-only Wallpaper implementation. The core architecture strictly adheres to Clean Architecture principles split across data, domain, and presentation layers.

## Backend Architecture

This application bypasses standard database servers to minimize latency and server overhead.
- **Data Catalog Storage**: Raw JSON structure hosted on a remote GitHub repository.
- **Image Provider**: Image URLs pointing to GitHub raw content or reputable CDNs.
- **Fail-safe offline mode**: Local assets are bundled inside the binary which work immediately without any network access.

### Custom GitHub JSON Catalog Schema
Host a file named `catalog.json` on your GitHub repository. The application reads from this endpoint:

```json
[
  {
    "id": "wp_005",
    "title": "M1 Smooth Lavender Line",
    "category": "Apple",
    "fileName": "apple_m1.png"
  }
]
```

## Structure Breakdown

- **Domain Layer**: Contains the core Immutable Enterprise entities (`Wallpaper`) and contract business rules (`WallpaperRepository`). Completely free of external framework dependencies.
- **Data Layer**: Contains concrete model objects supporting automated JSON mapping, remote datasources (`http.Client` API fetch), and local datasources powered by `shared_preferences` to lock Favorited wallpaper actions locally.
- **Presentation Layer**: Coordinate reactive controller models with `Provider`. Handles search filters, favorites toggle registers, category segments, list layouts, and wallpaper updates.

## Native Integration (Android Actions)

- **Set Screen actions**: The app invokes the native Android wallpaper manager via the `async_wallpaper` service. It can direct updates targetting the device Home Screen, Lock Screen, or both.
- **Local Download Caching**: Uses `flutter_cache_manager` for low-overhead caching, ensuring high performance since the system doesn't query the remote file host twice for a single preview.

## Getting Started

1. Open your terminal in this directory.
2. Ensure Flutter is installed on your workstation.
3. Install dependencies:
   ```bash
   flutter pub get
   ```
4. Place your custom offline wallpapers inside high-resolution asset directories:
   `assets/wallpapers/`
5. Map these assets in your pubspec catalog.
6. Run the application:
   ```bash
   flutter run
   ```

## Production Builds

This codebase holds full APK and AAB release pipelines built-in.
- **GitHub Actions Pipeline**: Active on push events to the main branch compiling the releases. See `.github/workflows/android.yml`.
- **Manual APK Compile**:
  ```bash
  flutter build apk --release --split-per-abi
  ```
- **Manual AAB Compile**:
  ```bash
  flutter build appbundle --release
  ```
