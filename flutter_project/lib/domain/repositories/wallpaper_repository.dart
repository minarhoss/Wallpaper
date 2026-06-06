import '../entities/wallpaper.dart';

abstract class WallpaperRepository {
  Future<List<Wallpaper>> getBundledOfflineWallpapers();
  Future<List<Wallpaper>> getOnlineWallpapersFromGitHub();
  Future<void> saveWallpaperToFavorites(String id);
  Future<void> removeWallpaperFromFavorites(String id);
  Future<List<String>> getFavoriteWallpaperIds();
}