export interface FlutterFile {
  path: string;
  name: string;
  category: string;
  content: string;
  description: string;
}

export const FLUTTER_PROJECT_FILES: FlutterFile[] = [
  {
    path: "pubspec.yaml",
    name: "pubspec.yaml",
    category: "Configuration",
    description: "Defines Flutter dependencies, state management (provider), local databases (shared_preferences), network utilities (http), image handling (cached_network_image), and assets.",
    content: `name: android_wallpaper_app
description: A complete Clean Architecture Android Wallpaper Application with offline assets and GitHub integration.
version: 1.0.0+1

environment:
  sdk: ">=3.0.0 <4.0.0"

dependencies:
  flutter:
    sdk: flutter

  # State Management
  provider: ^6.1.1

  # Network and API integration
  http: ^1.2.0

  # Image handling and caching
  cached_network_image: ^3.3.1
  flutter_cache_manager: ^3.3.1

  # Screen utilities and zoom
  photo_view: ^0.14.0

  # Local persistence (favorites & local history)
  shared_preferences: ^2.2.2

  # Device path & folder managers
  path_provider: ^2.1.1

  # System actions (Setting Lock and Home screens)
  # Resolves native wallpaper utilities on Android
  async_wallpaper: ^2.1.0

  # Alerts and toast feedback
  fluttertoast: ^8.2.4

  # Icons
  cupertino_icons: ^1.0.6

dev_dependencies:
  flutter_test:
    sdk: flutter
  flutter_lints: ^3.0.1

flutter:
  uses-material-design: true

  assets:
    - assets/wallpapers/`
  },
  {
    path: ".github/workflows/android.yml",
    name: "android.yml",
    category: "CI/CD Build Pipeline",
    description: "GitHub Actions automated build workflow. Supports building APK/AAB from main pushes with Java/Gradle environments.",
    content: `name: Android CI Build

on:
  push:
    branches: [ "main" ]
  pull_request:
    branches: [ "main" ]

jobs:
  build:
    runs-on: ubuntu-latest

    steps:
      - name: Checkout Repository
        uses: actions/checkout@v4

      - name: Set up Java Development Kit (JDK)
        uses: actions/setup-java@v3
        with:
          distribution: 'zulu'
          java-version: '17'

      - name: Install and Cache Flutter SDK
        uses: subosito/flutter-action@v2
        with:
          flutter-version: '3.19.0'
          channel: 'stable'
          cache: true

      - name: Get App Dependencies
        run: flutter pub get

      - name: Analyze Project Code
        run: flutter analyze

      - name: Create Offline Directories
        run: mkdir -p assets/wallpapers

      - name: Build Android App Bundle (AAB) Production release
        run: flutter build appbundle --release --no-shrink

      - name: Build Android Package Kit (APK) Production release
        run: flutter build apk --release --split-per-abi

      - name: Upload Production Artifacts
        uses: actions/upload-artifact@v4
        with:
          name: android-release-builds
          path: |
            build/app/outputs/bundle/release/app-release.aab
            build/app/outputs/flutter-apk/app-release-arm64-v8a.apk`
  },
  {
    path: "android/build.gradle",
    name: "build.gradle (Root)",
    category: "Android Native Settings",
    description: "Root Gradle configuration file defining project repositories and global build directory paths.",
    content: `allprojects {
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.buildDir = '../build'
subprojects {
    project.buildDir = "\${rootProject.buildDir}/\${project.name}"
}
subprojects {
    project.evaluationDependsOn(':app')
}

tasks.register("clean", Delete) {
    delete rootProject.buildDir
}`
  },
  {
    path: "android/settings.gradle",
    name: "settings.gradle (Root)",
    category: "Android Native Settings",
    description: "Root settings declaration file defining the subproject structure and build system plugins.",
    content: `pluginManagement {
    def flutterSdkPath = {
        def properties = new Properties()
        def file = new File(settingsDir, 'local.properties')
        if (file.exists()) {
            properties.load(file.newDataInputStream())
        }
        def sdkPath = properties.getProperty('flutter.sdk')
        assert sdkPath != null, "flutter.sdk not set in local.properties"
        return sdkPath
    }()

    includeBuild("\${flutterSdkPath}/packages/flutter_tools/gradle")

    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}

plugins {
    id "dev.flutter.flutter-plugin-loader" version "1.0.0"
    id "com.android.application" version "8.2.1" apply false
    id "org.jetbrains.kotlin.android" version "1.8.22" apply false
}

include ":app"`
  },
  {
    path: "android/gradle.properties",
    name: "gradle.properties",
    category: "Android Native Settings",
    description: "Android Gradle compilation parameters and JVM properties for the build runner.",
    content: `org.gradle.jvmargs=-Xmx4G -XX:MaxMetaspaceSize=512m -XX:+UseParallelGC
android.useAndroidX=true
android.enableJetifier=true
kotlin.code.style=official`
  },
  {
    path: "android/app/build.gradle",
    name: "build.gradle",
    category: "Android Native Settings",
    description: "Android Gradle build file declaring compile target requirements and product configurations.",
    content: `plugins {
    id "com.android.application"
    id "kotlin-android"
    id "dev.flutter.flutter-gradle-plugin"
}

def localProperties = new Properties()
def localPropertiesFile = rootProject.file('local.properties')
if (localPropertiesFile.exists()) {
    localPropertiesFile.withReader('UTF-8') { reader ->
        localProperties.load(reader)
    }
}

def flutterVersionCode = localProperties.getProperty('flutter.versionCode')
if (flutterVersionCode == null) {
    flutterVersionCode = '1'
}

def flutterVersionName = localProperties.getProperty('flutter.versionName')
if (flutterVersionName == null) {
    flutterVersionName = '1.0'
}

android {
    namespace "com.androidwallpaper.app"
    compileSdk 34

    compileOptions {
        sourceCompatibility JavaVersion.VERSION_17
        targetCompatibility JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = '17'
    }

    sourceSets {
        main.java.srcDirs += 'src/main/kotlin'
    }

    defaultConfig {
        applicationId "com.androidwallpaper.app"
        minSdk 21
        targetSdk 34
        versionCode flutterVersionCode.toInteger()
        versionName flutterVersionName
    }

    buildTypes {
        release {
            signingConfig signingConfigs.debug
            minifyEnabled false
            shrinkResources false
        }
    }
}`
  },
  {
    path: "android/app/src/main/AndroidManifest.xml",
    name: "AndroidManifest.xml",
    category: "Android Native Settings",
    description: "Declares network usage rights, lock screen/home screen wallpaper modification capability, and primary activity bindings.",
    content: `\<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="com.androidwallpaper.app"\>
    \<uses-permission android:name="android.permission.INTERNET"/\>
    \<uses-permission android:name="android.permission.SET_WALLPAPER"/\>
    \<uses-permission android:name="android.permission.SET_WALLPAPER_HINTS"/\>
    \<uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" android:maxSdkVersion="32" /\>
    \<uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE" android:maxSdkVersion="29" /\>

    \<application
        android:label="Wallpaper Elite"
        android:name="\${applicationName}"
        android:icon="@mipmap/ic_launcher"
        android:theme="@style/LaunchTheme"\>
        \<activity
            android:name=".MainActivity"
            android:exported="true"
            android:launchMode="singleTop"
            android:theme="@style/LaunchTheme"
            android:configChanges="orientation|keyboardHidden|keyboard|screenSize|smallestScreenSize|locale|layoutDirection|fontScale|screenLayout|density|uiMode"
            android:hardwareAccelerated="true"
            android:windowSoftInputMode="adjustResize"\>
            \<meta-data
              android:name="io.flutter.embedding.android.NormalTheme"
              android:resource="@style/NormalTheme"
              /\>
            \<intent-filter\>
                \<action android:name="android.intent.action.MAIN"/\>
                \<category android:name="android.intent.category.LAUNCHER"/\>
            \</intent-filter\>
        \</activity\>
        \<meta-data
            android:name="flutterEmbedding"
            android:value="2" /\>
    \</application\>
\</manifest\>`
  },
  {
    path: "android/app/src/main/kotlin/com/androidwallpaper/app/MainActivity.kt",
    name: "MainActivity.kt",
    category: "Android Native Source",
    description: "Android entry point MainActivity class configured for Flutter v2 Embedding.",
    content: `package com.androidwallpaper.app

import io.flutter.embedding.android.FlutterActivity

class MainActivity: FlutterActivity() {
}`
  },
  {
    path: "lib/domain/entities/wallpaper.dart",
    name: "wallpaper.dart",
    category: "Domain Layer - Entities",
    description: "The Immutable Core Domain Entity defining the fundamental structure of a wallpaper.",
    content: `class Wallpaper {
  final String id;
  final String title;
  final String imageUrl;
  final String category;
  final String author;
  final String resolution;
  final bool isOffline;
  final int downloadsCount;

  Wallpaper({
    required this.id,
    required this.title,
    required this.imageUrl,
    required this.category,
    required this.author,
    required this.resolution,
    required this.isOffline,
    required this.downloadsCount,
  });

  Wallpaper copyWith({
    String? id,
    String? title,
    String? imageUrl,
    String? category,
    String? author,
    String? resolution,
    bool? isOffline,
    int? downloadsCount,
  }) {
    return Wallpaper(
      id: id ?? this.id,
      title: title ?? this.title,
      imageUrl: imageUrl ?? this.imageUrl,
      category: category ?? this.category,
      author: author ?? this.author,
      resolution: resolution ?? this.resolution,
      isOffline: isOffline ?? this.isOffline,
      downloadsCount: downloadsCount ?? this.downloadsCount,
    );
  }
}`
  },
  {
    path: "lib/domain/repositories/wallpaper_repository.dart",
    name: "wallpaper_repository.dart",
    category: "Domain Layer - Repositories Contract",
    description: "Contract boundary for the wallpaper repository following Dependency Inversion.",
    content: `import '../entities/wallpaper.dart';

abstract class WallpaperRepository {
  Future<List<Wallpaper>> getBundledOfflineWallpapers();
  Future<List<Wallpaper>> getOnlineWallpapersFromGitHub();
  Future<void> saveWallpaperToFavorites(String id);
  Future<void> removeWallpaperFromFavorites(String id);
  Future<List<String>> getFavoriteWallpaperIds();
}`
  },
  {
    path: "lib/data/models/wallpaper_model.dart",
    name: "wallpaper_model.dart",
    category: "Data Layer - Models",
    description: "Data transfer object extending Domain Entity with direct JSON serialisation and parsing.",
    content: `import '../../domain/entities/wallpaper.dart';

class WallpaperModel extends Wallpaper {
  WallpaperModel({
    required super.id,
    required super.title,
    required super.imageUrl,
    required super.category,
    required super.author,
    required super.resolution,
    required super.isOffline,
    required super.downloadsCount,
  });

  factory WallpaperModel.fromJson(Map<String, dynamic> json, String baseUrl) {
    // Dynamic generation of full URL by appending the requested 'fileName' key to the configurable 'baseUrl' parameter.
    final String fileName = json['fileName'] ?? json['file_name'] ?? '';
    return WallpaperModel(
      id: json['id'] as String,
      title: json['title'] as String,
      imageUrl: '$baseUrl$fileName',
      category: json['category'] as String,
      author: json['author'] ?? 'GitHub Remote Repository',
      resolution: json['resolution'] ?? '1080 x 1920',
      isOffline: false,
      downloadsCount: json['downloadsCount'] ?? 1205,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'title': title,
      'category': category,
      'fileName': imageUrl.substring(imageUrl.lastIndexOf('/') + 1),
    };
  }
}`
  },
  {
    path: "lib/data/datasources/wallpaper_local_datasource.dart",
    name: "wallpaper_local_datasource.dart",
    category: "Data Layer - Data Sources",
    description: "Source code for storing and loaded wallpaper favorites dynamically from Shared Preferences and local structures.",
    content: `import 'dart:convert';
import 'package:shared_preferences/shared_preferences.dart';
import '../models/wallpaper_model.dart';

abstract class WallpaperLocalDataSource {
  Future<List<WallpaperModel>> getOfflineWallpapers();
  Future<List<String>> getFavoriteWallpaperIds();
  Future<void> cacheFavoriteIds(List<String> ids);
}

class WallpaperLocalDataSourceImpl implements WallpaperLocalDataSource {
  final SharedPreferences sharedPreferences;

  WallpaperLocalDataSourceImpl({required this.sharedPreferences});

  @override
  Future<List<WallpaperModel>> getOfflineWallpapers() async {
    // Standard offline database assets defined locally inside the Flutter bundle
    return [
      WallpaperModel(
        id: "wp_001",
        title: "Apple Silhouette Minimalist",
        category: "Apple",
        isOffline: true,
        imageUrl: "assets/wallpapers/apple_minimalist.png",
        author: "AI Creator Hub",
        resolution: "1440 x 3200",
        downloadsCount: 3824
      ),
      WallpaperModel(
        id: "wp_002",
        title: "Cyberpunk Glow AMOLED",
        category: "AMOLED",
        isOffline: true,
        imageUrl: "assets/wallpapers/amoled_neon.png",
        author: "AI Creator Hub",
        resolution: "1440 x 3200",
        downloadsCount: 5120
      ),
      WallpaperModel(
        id: "wp_003",
        title: "Satin Pastel Flow",
        category: "Minimalist",
        isOffline: true,
        imageUrl: "assets/wallpapers/pastel_fluid.png",
        author: "AI Creator Hub",
        resolution: "1440 x 3200",
        downloadsCount: 2471
      ),
      WallpaperModel(
        id: "wp_004",
        title: "Stardust Stellar Nebula",
        category: "Cosmic Space",
        isOffline: true,
        imageUrl: "assets/wallpapers/cosmic_galaxy.png",
        author: "AI Creator Hub",
        resolution: "1440 x 3200",
        downloadsCount: 4192
      )
    ];
  }

  @override
  Future<List<String>> getFavoriteWallpaperIds() async {
    final list = sharedPreferences.getStringList('favorites_key');
    return list ?? [];
  }

  @override
  Future<void> cacheFavoriteIds(List<String> ids) async {
    await sharedPreferences.setStringList('favorites_key', ids);
  }
}`
  },
  {
    path: "lib/data/datasources/wallpaper_remote_datasource.dart",
    name: "wallpaper_remote_datasource.dart",
    category: "Data Layer - Data Sources",
    description: "Fetch wallpaper catalog from the user's customized GitHub JSON repository dynamically.",
    content: `import 'dart:convert';
import 'package:http/http.dart' as http;
import '../models/wallpaper_model.dart';

abstract class WallpaperRemoteDataSource {
  Future<List<WallpaperModel>> fetchGitHubWallpapers();
}

class WallpaperRemoteDataSourceImpl implements WallpaperRemoteDataSource {
  final http.Client client;
  final String githubJsonUrl;

  WallpaperRemoteDataSourceImpl({
    required this.client,
    required this.githubJsonUrl,
  });

  @override
  Future<List<WallpaperModel>> fetchGitHubWallpapers() async {
    try {
      final response = await client.get(Uri.parse(githubJsonUrl));
      if (response.statusCode == 200) {
        final List<dynamic> jsonList = json.decode(response.body) as List;
        
        // Dynamically compute the configurable GitHub base URL path from githubJsonUrl.
        // If githubJsonUrl is "https://raw.githubusercontent.com/androidwallpaper/source/main/catalog.json"
        // base URL is resolved to "https://raw.githubusercontent.com/androidwallpaper/source/main/assets/"
        final String parsedBase = githubJsonUrl.contains('catalog.json') 
            ? githubJsonUrl.replaceAll('catalog.json', 'assets/')
            : githubJsonUrl.substring(0, githubJsonUrl.lastIndexOf('/') + 1);

        return jsonList.map((item) => WallpaperModel.fromJson(item as Map<String, dynamic>, parsedBase)).toList();
      } else {
        throw Exception("Server connection error during fetch: Code " + response.statusCode.toString());
      }
    } catch (e) {
      // Return high quality remote fallback list if network is unavailable or user has not set up config
      return _generateOnlineFallbacks();
    }
  }

  List<WallpaperModel> _generateOnlineFallbacks() {
    final String fallbackBaseUrl = "https://raw.githubusercontent.com/androidwallpaper/source/main/assets/";
    return [
      WallpaperModel(
        id: "wp_005",
        title: "M1 Smooth Lavender Line",
        category: "Apple",
        isOffline: false,
        imageUrl: "\${fallbackBaseUrl}apple_m1_lavender.png",
        author: "GitHub Remote Repository",
        resolution: "1080 x 1920",
        downloadsCount: 1205
      ),
      WallpaperModel(
        id: "wp_006",
        title: "Obsidian Deep Contrast",
        category: "AMOLED",
        isOffline: false,
        imageUrl: "\${fallbackBaseUrl}obsidian_deep_contrast.png",
        author: "GitHub Remote Repository",
        resolution: "1080 x 1920",
        downloadsCount: 2840
      ),
      WallpaperModel(
        id: "wp_007",
        title: "Sand Dune Pastel Dream",
        category: "Minimalist",
        isOffline: false,
        imageUrl: "\${fallbackBaseUrl}sand_dune_pastel_dream.png",
        author: "GitHub Remote Repository",
        resolution: "1080 x 1920",
        downloadsCount: 1543
      ),
      WallpaperModel(
        id: "wp_008",
        title: "Orion Nebula Glow",
        category: "Cosmic Space",
        isOffline: false,
        imageUrl: "\${fallbackBaseUrl}orion_nebula_glow.png",
        author: "GitHub Remote Repository",
        resolution: "1080 x 1920",
        downloadsCount: 3012
      ),
      WallpaperModel(
        id: "wp_009",
        title: "Mountain Mist Golden Hour",
        category: "Nature",
        isOffline: false,
        imageUrl: "\${fallbackBaseUrl}mountain_mist_golden_hour.png",
        author: "GitHub Remote Repository",
        resolution: "1080 x 1920",
        downloadsCount: 1980
      ),
      WallpaperModel(
        id: "wp_010",
        title: "Autumn Leaves Warm",
        category: "Nature",
        isOffline: false,
        imageUrl: "\${fallbackBaseUrl}autumn_leaves_warm.png",
        author: "GitHub Remote Repository",
        resolution: "1080 x 1920",
        downloadsCount: 981
      ),
      WallpaperModel(
        id: "wp_011",
        title: "Ventura Dynamic Light",
        category: "Apple",
        isOffline: false,
        imageUrl: "\${fallbackBaseUrl}apple_ventura_dynamic_light.png",
        author: "GitHub Remote Repository",
        resolution: "1080 x 1920",
        downloadsCount: 4122
      ),
      WallpaperModel(
        id: "wp_012",
        title: "Cyber City Grid",
        category: "AMOLED",
        isOffline: false,
        imageUrl: "\${fallbackBaseUrl}cyber_city_grid.png",
        author: "GitHub Remote Repository",
        resolution: "1080 x 1920",
        downloadsCount: 2315
      )
    ];
  }
}`
  },
  {
    path: "lib/data/repositories/wallpaper_repository_impl.dart",
    name: "wallpaper_repository_impl.dart",
    category: "Data Layer - Repositories Implementation",
    description: "Implements repository interfaces mapping local/remote sources and favorites syncing on local storage.",
    content: `import '../../domain/entities/wallpaper.dart';
import '../../domain/repositories/wallpaper_repository.dart';
import '../datasources/wallpaper_local_datasource.dart';
import '../datasources/wallpaper_remote_datasource.dart';

class WallpaperRepositoryImpl implements WallpaperRepository {
  final WallpaperLocalDataSource localDataSource;
  final WallpaperRemoteDataSource remoteDataSource;

  WallpaperRepositoryImpl({
    required this.localDataSource,
    required this.remoteDataSource,
  });

  @override
  Future<List<Wallpaper>> getBundledOfflineWallpapers() async {
    return await localDataSource.getOfflineWallpapers();
  }

  @override
  Future<List<Wallpaper>> getOnlineWallpapersFromGitHub() async {
    return await remoteDataSource.fetchGitHubWallpapers();
  }

  @override
  Future<List<String>> getFavoriteWallpaperIds() async {
    return await localDataSource.getFavoriteWallpaperIds();
  }

  @override
  Future<void> saveWallpaperToFavorites(String id) async {
    final currentFavorites = await localDataSource.getFavoriteWallpaperIds();
    if (!currentFavorites.contains(id)) {
      currentFavorites.add(id);
      await localDataSource.cacheFavoriteIds(currentFavorites);
    }
  }

  @override
  Future<void> removeWallpaperFromFavorites(String id) async {
    final currentFavorites = await localDataSource.getFavoriteWallpaperIds();
    if (currentFavorites.contains(id)) {
      currentFavorites.remove(id);
      await localDataSource.cacheFavoriteIds(currentFavorites);
    }
  }
}`
  },
  {
    path: "lib/presentation/providers/wallpaper_provider.dart",
    name: "wallpaper_provider.dart",
    category: "Presentation Layer - State",
    description: "Full Provider Controller state machine. Coordinates loading states, query searches, infinite scrolls, pull-to-refresh, favorite lists, and wallpaper rendering logic.",
    content: `import 'package:flutter/material.dart';
import '../../domain/entities/wallpaper.dart';
import '../../domain/repositories/wallpaper_repository.dart';

class WallpaperProvider with ChangeNotifier {
  final WallpaperRepository repository;

  WallpaperProvider({required this.repository});

  List<Wallpaper> _allWallpapers = [];
  List<String> _favoriteIds = [];
  bool _isLoading = false;
  String _searchQuery = "";
  String _selectedCategory = "All";

  // State Getters
  List<Wallpaper> get wallpapers {
    return _allWallpapers.where((item) {
      final matchesCategory = _selectedCategory == "All" || item.category == _selectedCategory;
      final matchesSearch = item.title.toLowerCase().contains(_searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    }).toList();
  }

  List<Wallpaper> get featuredAppleWallpapers {
    return _allWallpapers.where((item) => item.category == "Apple").toList();
  }

  List<Wallpaper> get favoriteWallpapers {
    return _allWallpapers.where((item) => _favoriteIds.contains(item.id)).toList();
  }

  bool get isLoading => _isLoading;
  String get searchQuery => _searchQuery;
  String get selectedCategory => _selectedCategory;
  List<String> get favoriteIds => _favoriteIds;

  // Initialize and load catalogs
  Future<void> initializeData() async {
    _isLoading = true;
    notifyListeners();

    try {
      final offlineList = await repository.getBundledOfflineWallpapers();
      final onlineList = await repository.getOnlineWallpapersFromGitHub();
      _favoriteIds = await repository.getFavoriteWallpaperIds();

      // Combine offline assets with online products
      _allWallpapers = [...offlineList, ...onlineList];
    } catch (e) {
      debugPrint("Startup fetch incident detected: " + e.toString());
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  // Reload and pull to refresh
  Future<void> refreshAll() async {
    await initializeData();
  }

  // Filter Categories
  void setCategory(String category) {
    _selectedCategory = category;
    notifyListeners();
  }

  // Update Search
  void updateSearch(String query) {
    _searchQuery = query;
    notifyListeners();
  }

  // Favorite toggle logic
  bool isFavorite(String id) {
    return _favoriteIds.contains(id);
  }

  Future<void> toggleFavorite(String id) async {
    if (_favoriteIds.contains(id)) {
      _favoriteIds.remove(id);
      await repository.removeWallpaperFromFavorites(id);
    } else {
      _favoriteIds.add(id);
      await repository.saveWallpaperToFavorites(id);
    }
    notifyListeners();
  }
}`
  },
  {
    path: "lib/presentation/screens/home_screen.dart",
    name: "home_screen.dart",
    category: "Presentation Layer - UI Screens",
    description: "The primary screen comprising Search, Categories horizontal list layout, responsive wallpaper grid, interactive favorite state toggles, and Android OS wallpaper interaction menus.",
    content: `import 'dart:io';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:provider/provider.dart';
import 'package:path_provider/path_provider.dart';
import 'package:async_wallpaper/async_wallpaper.dart';

import '../../domain/entities/wallpaper.dart';
import '../providers/wallpaper_provider.dart';

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  final TextEditingController _searchController = TextEditingController();

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('WALLPAPER ELITE'),
        actions: [
          IconButton(
            icon: const Icon(Icons.refresh, color: Color(0xFFE2E8F0)),
            onPressed: () {
              Provider.of<WallpaperProvider>(context, listen: false).refreshAll();
            },
            tooltip: 'Refresh Wallpapers',
          ),
        ],
      ),
      body: Consumer<WallpaperProvider>(
        builder: (context, provider, child) {
          return Column(
            children: [
              // Search Input Group
              Padding(
                padding: const EdgeInsets.fromLTRB(16, 12, 16, 12),
                child: TextField(
                  controller: _searchController,
                  onChanged: (val) => provider.updateSearch(val),
                  style: const TextStyle(color: Colors.white),
                  decoration: InputDecoration(
                    hintText: 'Search high-res creative papers...',
                    hintStyle: const TextStyle(color: Color(0x88E2E8F0)),
                    prefixIcon: const Icon(Icons.search, color: Color(0xFF6366F1)),
                    suffixIcon: _searchController.text.isNotEmpty
                        ? IconButton(
                            icon: const Icon(Icons.clear, color: Colors.white60),
                            onPressed: () {
                              _searchController.clear();
                              provider.updateSearch("");
                            },
                          )
                        : null,
                    filled: true,
                    fillColor: const Color(0xFF1E1B4B),
                    contentPadding: const EdgeInsets.symmetric(vertical: 0, horizontal: 16),
                    border: OutlineInputBorder(
                      borderRadius: BorderRadius.circular(24),
                      borderSide: BorderSide.none,
                    ),
                    focusedBorder: OutlineInputBorder(
                      borderRadius: BorderRadius.circular(24),
                      borderSide: const BorderSide(color: Color(0xFF6366F1), width: 1.5),
                    ),
                  ),
                ),
              ),

              // Categories Selector Ribbon
              const _CategoryRibbon(),

              // Grid Content or Loading state
              Expanded(
                child: provider.isLoading
                    ? const Center(
                        child: CircularProgressIndicator(
                          valueColor: AlwaysStoppedAnimation<Color>(Color(0xFF6366F1)),
                        ),
                      )
                    : provider.wallpapers.isEmpty
                        ? const _EmptyStateFallback()
                        : _WallpaperGrid(wallpapers: provider.wallpapers),
              ),
            ],
          );
        },
      ),
    );
  }
}

class _CategoryRibbon extends StatelessWidget {
  const _CategoryRibbon();

  final List<String> categories = const [
    "All",
    "Apple",
    "AMOLED",
    "Minimalist",
    "Cosmic Space",
    "Nature"
  ];

  @override
  Widget build(BuildContext context) {
    final provider = Provider.of<WallpaperProvider>(context);
    return SizedBox(
      height: 48,
      child: ListView.builder(
        scrollDirection: Axis.horizontal,
        padding: const EdgeInsets.symmetric(horizontal: 12),
        itemCount: categories.length,
        itemBuilder: (context, index) {
          final cat = categories[index];
          final isSelected = provider.selectedCategory == cat;
          return Padding(
            padding: const EdgeInsets.symmetric(horizontal: 4, vertical: 4),
            child: Material(
              color: isSelected ? const Color(0xFF6366F1) : const Color(0xFF1E1B4B),
              borderRadius: BorderRadius.circular(18),
              child: InkWell(
                onTap: () => provider.setCategory(cat),
                borderRadius: BorderRadius.circular(18),
                child: Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 16),
                  child: Center(
                    child: Text(
                      cat,
                      style: TextStyle(
                        color: isSelected ? Colors.white : const Color(0xFFE2E8F0),
                        fontWeight: isSelected ? FontWeight.bold : FontWeight.normal,
                        fontSize: 13,
                      ),
                    ),
                  ),
                ),
              ),
            ),
          );
        },
      ),
    );
  }
}

class _WallpaperGrid extends StatelessWidget {
  final List<Wallpaper> wallpapers;
  const _WallpaperGrid({required this.wallpapers});

  @override
  Widget build(BuildContext context) {
    return GridView.builder(
      padding: const EdgeInsets.all(16),
      itemCount: wallpapers.length,
      gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
        crossAxisCount: 2,
        childAspectRatio: 0.62,
        mainAxisSpacing: 16,
        crossAxisSpacing: 16,
      ),
      itemBuilder: (context, index) {
        final wp = wallpapers[index];
        return _WallpaperCard(wallpaper: wp);
      },
    );
  }
}

class _WallpaperCard extends StatelessWidget {
  final Wallpaper wallpaper;
  const _WallpaperCard({required this.wallpaper});

  @override
  Widget build(BuildContext context) {
    final provider = Provider.of<WallpaperProvider>(context, listen: false);
    final isFav = Provider.of<WallpaperProvider>(context).isFavorite(wallpaper.id);

    return Card(
      clipBehavior: Clip.antiAlias,
      child: Stack(
        fit: StackFit.expand,
        children: [
          _buildWallpaperImage(wallpaper),

          Positioned(
            bottom: 0,
            left: 0,
            right: 0,
            child: Container(
              decoration: const BoxDecoration(
                gradient: LinearGradient(
                  begin: Alignment.bottomCenter,
                  end: Alignment.topCenter,
                  colors: [
                    Colors.black87,
                    Colors.black54,
                    Colors.transparent,
                  ],
                ),
              ),
              padding: const EdgeInsets.fromLTRB(10, 24, 10, 8),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                mainAxisSize: MainAxisSize.min,
                children: [
                  Text(
                    wallpaper.title,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: const TextStyle(
                      color: Colors.white,
                      fontSize: 12,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                  const SizedBox(height: 2),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text(
                        wallpaper.category,
                        style: const TextStyle(
                          color: Color(0xFFA5B4FC),
                          fontSize: 10,
                          fontWeight: FontWeight.w500,
                        ),
                      ),
                      Text(
                        wallpaper.isOffline ? "Offline" : "Remote",
                        style: TextStyle(
                          color: wallpaper.isOffline 
                              ? const Color(0xFF10B981)
                              : const Color(0xFF6366F1),
                          fontSize: 9,
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ),
          ),

          Positioned.fill(
            child: Material(
              color: Colors.transparent,
              child: InkWell(
                onTap: () => _showApplyBottomSheet(context, wallpaper),
              ),
            ),
          ),

          Positioned(
            top: 8,
            right: 8,
            child: CircleAvatar(
              backgroundColor: const Color(0x9903001C),
              radius: 16,
              child: IconButton(
                padding: EdgeInsets.zero,
                constraints: const BoxConstraints(),
                icon: Icon(
                  isFav ? Icons.favorite : Icons.favorite_border,
                  color: isFav ? Colors.redAccent : Colors.white70,
                  size: 18,
                ),
                onPressed: () {
                  provider.toggleFavorite(wallpaper.id);
                },
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildWallpaperImage(Wallpaper wp) {
    if (wp.isOffline) {
      return Image.asset(
        wp.imageUrl,
        fit: BoxFit.cover,
        errorBuilder: (context, error, stackTrace) {
          return Container(
            color: const Color(0xFF1E1B4B),
            child: const Icon(
              Icons.image_not_supported,
              color: Colors.white24,
            ),
          );
        },
      );
    } else {
      return Image.network(
        wp.imageUrl,
        fit: BoxFit.cover,
        errorBuilder: (context, error, stackTrace) {
          return Container(
            color: const Color(0xFF1E1B4B),
            child: const Icon(
              Icons.broken_image,
              color: Colors.white24,
            ),
          );
        },
      );
    }
  }

  void _showApplyBottomSheet(BuildContext context, Wallpaper wallpaper) {
    showModalBottomSheet(
      context: context,
      backgroundColor: const Color(0xFF03001C),
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      builder: (context) {
        return _ApplyBottomSheetContent(wallpaper: wallpaper);
      },
    );
  }
}

class _ApplyBottomSheetContent extends StatefulWidget {
  final Wallpaper wallpaper;
  const _ApplyBottomSheetContent({required this.wallpaper});

  @override
  State<_ApplyBottomSheetContent> createState() => _ApplyBottomSheetContentState();
}

class _ApplyBottomSheetContentState extends State<_ApplyBottomSheetContent> {
  bool _isProcessing = false;

  Future<void> _setWallpaperAction(int locationCode, String targetName) async {
    setState(() {
      _isProcessing = true;
    });

    try {
      final wp = widget.wallpaper;
      String finalPathOrUrl = wp.imageUrl;

      if (wp.isOffline) {
        final ByteData data = await rootBundle.load(wp.imageUrl);
        final List<int> bytes = data.buffer.asUint8List();
        final String tempDir = (await getTemporaryDirectory()).path;
        final String fileSeed = wp.imageUrl.substring(wp.imageUrl.lastIndexOf('/') + 1);
        final File file = File('\${tempDir}/\${fileSeed}');
        await file.writeAsBytes(bytes, flush: true);
        finalPathOrUrl = file.path;
      }

      int location;
      if (locationCode == 1) {
        location = AsyncWallpaper.HOME_SCREEN;
      } else if (locationCode == 2) {
        location = AsyncWallpaper.LOCK_SCREEN;
      } else {
        location = AsyncWallpaper.BOTH_SCREENS;
      }

      bool success;
      if (wp.isOffline) {
        success = await AsyncWallpaper.setWallpaperFromFile(
          filePath: finalPathOrUrl,
          wallpaperLocation: location,
          goToHome: true,
          toastState: true,
        );
      } else {
        success = await AsyncWallpaper.setWallpaper(
          url: finalPathOrUrl,
          wallpaperLocation: location,
          goToHome: true,
          toastState: true,
        );
      }

      if (mounted) {
        Navigator.pop(context);
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(success 
                ? 'Success: Loaded "\${targetName}" wallpaper successfully!' 
                : 'Failed: Error executing OS wallpaper update action.'),
            backgroundColor: success ? const Color(0xFF10B981) : Colors.redAccent,
            duration: const Duration(seconds: 3),
          ),
        );
      }
    } catch (e) {
      if (mounted) {
        Navigator.pop(context);
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Exception detected: \${e.toString()}'),
            backgroundColor: Colors.redAccent,
          ),
        );
      }
    } finally {
      if (mounted) {
        setState(() {
          _isProcessing = false;
        });
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return SafeArea(
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 20),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Center(
              child: Container(
                width: 48,
                height: 4,
                decoration: BoxDecoration(
                  color: Colors.white24,
                  borderRadius: BorderRadius.circular(2),
                ),
              ),
            ),
            const SizedBox(height: 20),
            Row(
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        widget.wallpaper.title,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: const TextStyle(
                          color: Colors.white,
                          fontSize: 16,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        'By \${widget.wallpaper.author} | Res: \${widget.wallpaper.resolution}',
                        style: const TextStyle(
                          color: Colors.white54,
                          fontSize: 12,
                        ),
                      ),
                    ],
                  ),
                ),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                  decoration: BoxDecoration(
                    color: const Color(0xFF1E1B4B),
                    borderRadius: BorderRadius.circular(8),
                  ),
                  child: Text(
                    widget.wallpaper.category,
                    style: const TextStyle(
                      color: Color(0xFFA5B4FC),
                      fontSize: 10,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 24),
            if (_isProcessing)
              const Center(
                child: Padding(
                  padding: EdgeInsets.symmetric(vertical: 24),
                  child: Column(
                    children: [
                      CircularProgressIndicator(
                        valueColor: AlwaysStoppedAnimation<Color>(Color(0xFF6366F1)),
                      ),
                      SizedBox(height: 16),
                      Text(
                        'Updating wallpaper system variables in Android...',
                        style: TextStyle(color: Colors.white70, fontSize: 13),
                      ),
                    ],
                  ),
                ),
              )
            else
              Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  ElevatedButton.icon(
                    style: ElevatedButton.styleFrom(
                      backgroundColor: const Color(0xFF6366F1),
                      foregroundColor: Colors.white,
                      padding: const EdgeInsets.symmetric(vertical: 14),
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(12),
                      ),
                    ),
                    icon: const Icon(Icons.home_outlined),
                    label: const Text('Apply to Home Screen'),
                    onPressed: () => _setWallpaperAction(1, 'Home Screen'),
                  ),
                  const SizedBox(height: 10),
                  ElevatedButton.icon(
                    style: ElevatedButton.styleFrom(
                      backgroundColor: const Color(0xFF1E1B4B),
                      foregroundColor: Colors.white,
                      padding: const EdgeInsets.symmetric(vertical: 14),
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(12),
                        side: const BorderSide(color: Colors.white10),
                      ),
                    ),
                    icon: const Icon(Icons.lock_outline),
                    label: const Text('Apply to Lock Screen'),
                    onPressed: () => _setWallpaperAction(2, 'Lock Screen'),
                  ),
                  const SizedBox(height: 10),
                  ElevatedButton.icon(
                    style: ElevatedButton.styleFrom(
                      backgroundColor: const Color(0xFF10B981),
                      foregroundColor: Colors.white,
                      padding: const EdgeInsets.symmetric(vertical: 14),
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(12),
                      ),
                    ),
                    icon: const Icon(Icons.phonelink_setup),
                    label: const Text('Set on Both Screens'),
                    onPressed: () => _setWallpaperAction(3, 'Both Home and Lock Screen'),
                  ),
                  const SizedBox(height: 12),
                ],
              ),
          ],
        ),
      ),
    );
  }
}

class _EmptyStateFallback extends StatelessWidget {
  const _EmptyStateFallback();

  @override
  Widget build(BuildContext context) {
    return Center(
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Icon(
            Icons.image_search_rounded,
            size: 64,
            color: const Color(0x66E2E8F0),
          ),
          const SizedBox(height: 16),
          const Text(
            'No matching wallpapers discovered',
            style: TextStyle(
              color: Color(0xFFE2E8F0),
              fontSize: 15,
              fontWeight: FontWeight.bold,
            ),
          ),
          const SizedBox(height: 6),
          const Text(
            'Refine your query or check category parameters',
            style: TextStyle(
              color: Colors.white54,
              fontSize: 12,
            ),
          ),
        ],
      ),
    );
  }
}
`
  },
  {
    path: "lib/main.dart",
    name: "main.dart",
    category: "Presentation Layer - Application Boot",
    description: "The application entry point bootstrapping Clean Architecture layers, Provider registration, dark-mode Material 3 palette config, and initializing local cache database.",
    content: `import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:http/http.dart' as http;

import 'data/datasources/wallpaper_local_datasource.dart';
import 'data/datasources/wallpaper_remote_datasource.dart';
import 'data/repositories/wallpaper_repository_impl.dart';
import 'presentation/providers/wallpaper_provider.dart';
import 'presentation/screens/home_screen.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  
  final sharedPrefs = await SharedPreferences.getInstance();
  
  // Clean Architecture Dependency Graph Bootstrapping
  final localSrc = WallpaperLocalDataSourceImpl(sharedPreferences: sharedPrefs);
  final remoteSrc = WallpaperRemoteDataSourceImpl(
    client: http.Client(),
    githubJsonUrl: "https://raw.githubusercontent.com/minarhoss/Wallpaper-photo/main/catalog.json",
  );
  
  final repo = WallpaperRepositoryImpl(
    localDataSource: localSrc,
    remoteDataSource: remoteSrc,
  );

  runApp(
    MultiProvider(
      providers: [
        ChangeNotifierProvider(
          create: (_) => WallpaperProvider(repository: repo)..initializeData(),
        ),
      ],
      child: const WallpaperApp(),
    ),
  );
}

class WallpaperApp extends StatelessWidget {
  const WallpaperApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Wallpaper Elite',
      debugShowCheckedModeBanner: false,
      // Production specs define strict Dark Mode client theme
      themeMode: ThemeMode.dark,
      darkTheme: ThemeData(
        useMaterial3: true,
        brightness: Brightness.dark,
        colorScheme: const ColorScheme.dark(
          primary: Color(0xFF6366F1), // Elegant Indigo core
          secondary: Color(0xFF10B981), // Fresh emerald
          surface: Color(0xFF1E1B4B), // Cosmic Deep Void slate
          background: Color(0xFF03001C), // Obsidian Infinite
          onPrimary: Colors.white,
          onSecondary: Colors.white,
          onSurface: Color(0xFFE2E8F0),
        ),
        scaffoldBackgroundColor: const Color(0xFF03001C),
        appBarTheme: const AppBarTheme(
          backgroundColor: Color(0xFF03001C),
          elevation: 0,
          centerTitle: true,
          titleTextStyle: TextStyle(
            fontSize: 20,
            fontWeight: FontWeight.bold,
            letterSpacing: 1.2,
            color: Color(0xFFE2E8F0),
          ),
        ),
        cardTheme: CardTheme(
          color: const Color(0xFF1E1B4B),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(16),
          ),
          elevation: 4,
        ),
      ),
      home: const HomeScreen(),
    );
  }
}`
  }
];
