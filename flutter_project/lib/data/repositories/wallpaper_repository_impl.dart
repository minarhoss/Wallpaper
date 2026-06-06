import '../../domain/entities/wallpaper.dart';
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
}