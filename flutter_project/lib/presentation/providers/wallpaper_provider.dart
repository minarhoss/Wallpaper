import 'package:flutter/material.dart';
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
  List<Wallpaper> get allWallpapers => _allWallpapers;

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

    List<Wallpaper> offlineList = [];
    List<Wallpaper> onlineList = [];

    try {
      offlineList = await repository.getBundledOfflineWallpapers();
    } catch (e) {
      debugPrint("Offline load incident: " + e.toString());
    }

    try {
      onlineList = await repository.getOnlineWallpapersFromGitHub();
    } catch (e) {
      debugPrint("Online/GitHub load incident: " + e.toString());
    }

    try {
      _favoriteIds = await repository.getFavoriteWallpaperIds();
    } catch (e) {
      debugPrint("Favorites load incident: " + e.toString());
    }

    _allWallpapers = [...offlineList, ...onlineList];
    _isLoading = false;
    notifyListeners();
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
}