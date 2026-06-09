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
        id: "wp_006",
        title: "Lavender Waves macOS",
        category: "Apple",
        isOffline: true,
        imageUrl: "assets/wallpapers/apple_minimalist.png",
        author: "AI Creator Hub",
        resolution: "1440 x 3200",
        downloadsCount: 95420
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