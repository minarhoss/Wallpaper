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
        downloadsCount: 120047
      ),
      WallpaperModel(
        id: "wp_002",
        title: "Cyberpunk Glow AMOLED",
        category: "AMOLED",
        isOffline: true,
        imageUrl: "assets/wallpapers/amoled_neon.png",
        author: "AI Creator Hub",
        resolution: "1440 x 3200",
        downloadsCount: 60094
      ),
      WallpaperModel(
        id: "wp_003",
        title: "Satin Pastel Flow",
        category: "Minimalist",
        isOffline: true,
        imageUrl: "assets/wallpapers/pastel_fluid.png",
        author: "AI Creator Hub",
        resolution: "1440 x 3200",
        downloadsCount: 40141
      ),
      WallpaperModel(
        id: "wp_004",
        title: "Stardust Stellar Nebula",
        category: "Cosmic Space",
        isOffline: true,
        imageUrl: "assets/wallpapers/cosmic_galaxy.png",
        author: "AI Creator Hub",
        resolution: "1440 x 3200",
        downloadsCount: 30188
      ),
      WallpaperModel(
        id: "wp_005",
        title: "Cyberpunk Neon City Grid",
        category: "AMOLED",
        isOffline: true,
        imageUrl: "assets/wallpapers/cyberpunk_neon_city_1780663509227.png",
        author: "AI Creator Hub",
        resolution: "1440 x 3200",
        downloadsCount: 24235
      ),
      WallpaperModel(
        id: "wp_006",
        title: "Lavender Waves macOS",
        category: "Apple",
        isOffline: true,
        imageUrl: "assets/wallpapers/lavender_waves_macos_1780663523919.png",
        author: "AI Creator Hub",
        resolution: "1440 x 3200",
        downloadsCount: 20282
      ),
      WallpaperModel(
        id: "wp_007",
        title: "Obsidian Liquid Matte",
        category: "AMOLED",
        isOffline: true,
        imageUrl: "assets/wallpapers/obsidian_liquid_matte_1780663539531.png",
        author: "AI Creator Hub",
        resolution: "1440 x 3200",
        downloadsCount: 17471
      ),
      WallpaperModel(
        id: "wp_008",
        title: "Sahara Desert Sunset",
        category: "Nature",
        isOffline: true,
        imageUrl: "assets/wallpapers/sahara_desert_sunset_1780663554267.png",
        author: "AI Creator Hub",
        resolution: "1440 x 3200",
        downloadsCount: 15376
      ),
      WallpaperModel(
        id: "wp_009",
        title: "Orion Deep Nebula",
        category: "Cosmic Space",
        isOffline: true,
        imageUrl: "assets/wallpapers/orion_deep_nebula_1780663569201.png",
        author: "AI Creator Hub",
        resolution: "1440 x 3200",
        downloadsCount: 13756
      ),
      WallpaperModel(
        id: "wp_010",
        title: "Fuji Cherry Blossom",
        category: "Nature",
        isOffline: true,
        imageUrl: "assets/wallpapers/fuji_cherry_blossom_1780663582072.png",
        author: "AI Creator Hub",
        resolution: "1440 x 3200",
        downloadsCount: 12470
      ),
      WallpaperModel(
        id: "wp_011",
        title: "Sage Minimalist Terrazzo",
        category: "Minimalist",
        isOffline: true,
        imageUrl: "assets/wallpapers/sage_minimalist_terrazzo_1780663596809.png",
        author: "AI Creator Hub",
        resolution: "1440 x 3200",
        downloadsCount: 11426
      ),
      WallpaperModel(
        id: "wp_012",
        title: "Nordic Forest Mist",
        category: "Nature",
        isOffline: true,
        imageUrl: "assets/wallpapers/nordic_forest_mist_1780663613346.png",
        author: "AI Creator Hub",
        resolution: "1440 x 3200",
        downloadsCount: 10564
      ),
      WallpaperModel(
        id: "wp_013",
        title: "Geometric Pastel Arch",
        category: "Minimalist",
        isOffline: true,
        imageUrl: "assets/wallpapers/geometric_pastel_arch_1780663638096.png",
        author: "AI Creator Hub",
        resolution: "1440 x 3200",
        downloadsCount: 9841
      ),
      WallpaperModel(
        id: "wp_014",
        title: "Retro Mac Sunset",
        category: "Apple",
        isOffline: true,
        imageUrl: "assets/wallpapers/retro_mac_sunset_1780663651225.png",
        author: "AI Creator Hub",
        resolution: "1440 x 3200",
        downloadsCount: 9229
      ),
      WallpaperModel(
        id: "wp_015",
        title: "Golden Hour Mountain Peak",
        category: "Nature",
        isOffline: true,
        imageUrl: "assets/wallpapers/golden_hour_mountain_1780663667802.png",
        author: "AI Creator Hub",
        resolution: "1440 x 3200",
        downloadsCount: 8705
      ),
      WallpaperModel(
        id: "wp_016",
        title: "Liquid Dark Metal Flow",
        category: "AMOLED",
        isOffline: true,
        imageUrl: "assets/wallpapers/liquid_dark_metal_1780663684438.png",
        author: "AI Creator Hub",
        resolution: "1440 x 3200",
        downloadsCount: 8252
      ),
      WallpaperModel(
        id: "wp_017",
        title: "Autumn Leaves Warm",
        category: "Nature",
        isOffline: true,
        imageUrl: "assets/wallpapers/autumn_leaves_warm_1780663699595.png",
        author: "AI Creator Hub",
        resolution: "1440 x 3200",
        downloadsCount: 7857
      ),
      WallpaperModel(
        id: "wp_018",
        title: "Blue Nebula Glow",
        category: "Cosmic Space",
        isOffline: true,
        imageUrl: "assets/wallpapers/blue_nebula_glow_1780663714001.png",
        author: "AI Creator Hub",
        resolution: "1440 x 3200",
        downloadsCount: 7512
      ),
      WallpaperModel(
        id: "wp_019",
        title: "Sand Dune Pastel",
        category: "Minimalist",
        isOffline: true,
        imageUrl: "assets/wallpapers/sand_dune_pastel_1780663727760.png",
        author: "AI Creator Hub",
        resolution: "1440 x 3200",
        downloadsCount: 7209
      ),
      WallpaperModel(
        id: "wp_020",
        title: "Apple M1 Lavender Wave",
        category: "Apple",
        isOffline: true,
        imageUrl: "assets/wallpapers/apple_m1_lavender_1780663742102.png",
        author: "AI Creator Hub",
        resolution: "1440 x 3200",
        downloadsCount: 6940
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
}