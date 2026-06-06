import 'dart:async';
import 'dart:io';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:provider/provider.dart';
import 'package:path_provider/path_provider.dart';
import 'package:async_wallpaper/async_wallpaper.dart';

import '../../domain/entities/wallpaper.dart';
import '../providers/wallpaper_provider.dart';

// Material 3 Color Spec Consts matching PhoneSimulator exactly
class M3Colors {
  static const bg = Color(0xFF1C1B1F);
  static const surface = Color(0xFF25232A);
  static const surfaceVariant = Color(0xFF49454F);
  static const primary = Color(0xFFD0BCFF);
  static const onPrimary = Color(0xFF381E72);
  static const text = Color(0xFFE6E1E5);
  static const textMuted = Color(0xFFCAC4D0);
  static const error = Color(0xFFF2B8B5);
}

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  int _currentTabIndex = 0; // 0 = Home, 1 = Categories, 2 = Search, 3 = Favorites
  final TextEditingController _searchController = TextEditingController();

  // Full Screen Preview Overlay State
  Wallpaper? _activeWallpaper;
  double _zoomScale = 1.0;
  bool _showApplyDialog = false;
  String _downloadState = 'idle'; // 'idle', 'downloading', 'downloaded'
  int _downloadProgress = 0;
  Timer? _downloadTimer;
  bool _isRefreshing = false;

  @override
  void initState() {
    super.initState();
    _searchController.addListener(() {
      final query = _searchController.text;
      Provider.of<WallpaperProvider>(context, listen: false).updateSearch(query);
    });
  }

  @override
  void dispose() {
    _searchController.dispose();
    _downloadTimer?.cancel();
    super.dispose();
  }

  // Trigger simulated pull to refresh
  Future<void> _triggerRefresh() async {
    setState(() {
      _isRefreshing = true;
    });
    
    // Call repository / provider refresh
    await Provider.of<WallpaperProvider>(context, listen: false).refreshAll();
    
    await Future.delayed(const Duration(milliseconds: 1000));
    if (mounted) {
      setState(() {
        _isRefreshing = false;
      });
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Database refreshed successfully'),
          backgroundColor: Color(0xFF0F2618),
          duration: Duration(seconds: 2),
        ),
      );
    }
  }

  // Trigger simulated cache downloading
  void _triggerDownloadCache(Wallpaper wallpaper) {
    if (_downloadState == 'downloaded') {
      _showToast('Already cached locally');
      return;
    }

    setState(() {
      _downloadState = 'downloading';
      _downloadProgress = 0;
    });

    _downloadTimer?.cancel();
    _downloadTimer = Timer.periodic(const Duration(milliseconds: 100), (timer) {
      if (!mounted) {
        timer.cancel();
        return;
      }
      setState(() {
        if (_downloadProgress >= 100) {
          timer.cancel();
          _downloadState = 'downloaded';
          _showToast('Successfully cached: ${wallpaper.title}');
        } else {
          _downloadProgress += 10;
        }
      });
    });
  }

  void _showToast(String message) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Row(
          children: [
            const CircleAvatar(
              radius: 4,
              backgroundColor: M3Colors.primary,
            ),
            const SizedBox(width: 8),
            Text(
              message,
              style: const TextStyle(color: M3Colors.text, fontSize: 12),
            ),
          ],
        ),
        backgroundColor: M3Colors.surface,
        duration: const Duration(seconds: 2),
        behavior: SnackBarBehavior.floating,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(20),
          side: const BorderSide(color: Color(0x33D0BCFF)),
        ),
      ),
    );
  }

  // Execute actual android wallpaper update action using AsyncWallpaper
  Future<void> _setWallpaperAction(int locationCode, String targetName) async {
    if (_activeWallpaper == null) return;
    
    setState(() {
      _showApplyDialog = false;
    });

    // Show processing dynamic loaders
    showDialog(
      context: context,
      barrierDismissible: false,
      builder: (context) => const Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            CircularProgressIndicator(
              valueColor: AlwaysStoppedAnimation<Color>(M3Colors.primary),
            ),
            SizedBox(height: 16),
            Text(
              'Updating wallpaper system variables in Android...',
              style: TextStyle(
                color: M3Colors.text,
                fontSize: 13,
                decoration: TextDecoration.none,
              ),
            ),
          ],
        ),
      ),
    );

    try {
      final wp = _activeWallpaper!;
      String finalPathOrUrl = wp.imageUrl;
      bool isActuallyOffline = wp.isOffline;

      final isBundled = wp.imageUrl == "assets/wallpapers/apple_minimalist.png" ||
                        wp.imageUrl == "assets/wallpapers/amoled_neon.png" ||
                        wp.imageUrl == "assets/wallpapers/pastel_fluid.png" ||
                        wp.imageUrl == "assets/wallpapers/cosmic_galaxy.png";

      if (wp.isOffline && !isBundled) {
        final seed = wp.title.toLowerCase().replaceAll(RegExp(r'[^a-z0-9]'), '_');
        finalPathOrUrl = "https://picsum.photos/seed/$seed/1080/1920";
        isActuallyOffline = false;
      }

      if (isActuallyOffline) {
        final ByteData data = await rootBundle.load(wp.imageUrl);
        final List<int> bytes = data.buffer.asUint8List();
        final String tempDir = (await getTemporaryDirectory()).path;
        final String fileSeed = wp.imageUrl.substring(wp.imageUrl.lastIndexOf('/') + 1);
        final File file = File('$tempDir/$fileSeed');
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
      if (isActuallyOffline) {
        success = await AsyncWallpaper.setWallpaperFromFile(
          filePath: finalPathOrUrl,
          wallpaperLocation: location,
          goToHome: true,
        );
      } else {
        success = await AsyncWallpaper.setWallpaper(
          url: finalPathOrUrl,
          wallpaperLocation: location,
          goToHome: true,
        );
      }

      if (mounted) {
        Navigator.pop(context); // Close processing dialog
        
        setState(() {
          _activeWallpaper = null; // Close preview overlay
        });

        _showToast(success 
            ? 'Successfully set as $targetName' 
            : 'Error updating wallpaper.');
      }
    } catch (e) {
      if (mounted) {
        Navigator.pop(context); // Close processing dialog
        _showToast('Exception detected: ${e.toString()}');
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Consumer<WallpaperProvider>(
      builder: (context, provider, child) {
        // If previewing a wallpaper fullscreen, show full screen overlay immediately
        if (_activeWallpaper != null) {
          return _buildFullScreenPreview();
        }

        // Standard Home views
        Widget activeBody;
        switch (_currentTabIndex) {
          case 0:
            activeBody = provider.isLoading
                ? const Center(
                    child: CircularProgressIndicator(
                      valueColor: AlwaysStoppedAnimation<Color>(M3Colors.primary),
                    ),
                  )
                : _buildHomeTab(provider);
            break;
          case 1:
            activeBody = _buildCategoriesTab(provider);
            break;
          case 2:
            activeBody = _buildSearchTab(provider);
            break;
          case 3:
            activeBody = _buildFavoritesTab(provider);
            break;
          default:
            activeBody = const SizedBox.shrink();
        }

        return Scaffold(
          backgroundColor: M3Colors.bg,
          body: SafeArea(
            bottom: false,
            child: activeBody,
          ),
          bottomNavigationBar: _buildBottomNavigationBar(),
        );
      },
    );
  }

  // --- TOP HEADER WORK ---
  Widget _buildTopHeader(String title, String subtitle, {bool showRefresh = false}) {
    return Padding(
      padding: const EdgeInsets.fromLTRB(16, 12, 16, 16),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              mainAxisSize: MainAxisSize.min,
              children: [
                Text(
                  subtitle.toUpperCase(),
                  style: const TextStyle(
                    fontSize: 10,
                    fontWeight: FontWeight.w500,
                    color: M3Colors.primary,
                    letterSpacing: 1.5,
                    fontFamily: 'monospace',
                  ),
                ),
                Text(
                  title,
                  style: const TextStyle(
                    fontSize: 18,
                    fontWeight: FontWeight.bold,
                    color: Colors.white,
                    letterSpacing: 0.5,
                  ),
                ),
              ],
            ),
          ),
          if (showRefresh)
            Material(
              color: M3Colors.surfaceVariant.withOpacity(0.4),
              borderRadius: BorderRadius.circular(8),
              child: Container(
                decoration: BoxDecoration(
                  borderRadius: BorderRadius.circular(8),
                  border: Border.all(color: M3Colors.surfaceVariant.withOpacity(0.6)),
                ),
                child: IconButton(
                  visualDensity: VisualDensity.compact,
                  icon: _isRefreshing
                      ? const SizedBox(
                          width: 14,
                          height: 14,
                          child: CircularProgressIndicator(
                            strokeWidth: 2,
                            valueColor: AlwaysStoppedAnimation<Color>(M3Colors.primary),
                          ),
                        )
                      : const Icon(
                          Icons.refresh,
                          size: 16,
                          color: M3Colors.textMuted,
                        ),
                  onPressed: _isRefreshing ? null : _triggerRefresh,
                  tooltip: 'Pull to Refresh',
                ),
              ),
            ),
        ],
      ),
    );
  }

  // --- HOME TAB WORK ---
  Widget _buildHomeTab(WallpaperProvider provider) {
    final showFeatured = provider.selectedCategory == 'All' && provider.searchQuery.isEmpty;
    final featuredWallpapers = provider.featuredAppleWallpapers;

    return ListView(
      physics: const BouncingScrollPhysics(),
      padding: EdgeInsets.zero,
      children: [
        _buildTopHeader('Wallpaper Elite', 'Platform', showRefresh: true),
        if (showFeatured && featuredWallpapers.isNotEmpty) ...[
          _buildFeaturedCarousel(featuredWallpapers),
          const SizedBox(height: 16),
        ],
        // Quick filter
        const Padding(
          padding: EdgeInsets.symmetric(horizontal: 16, vertical: 4),
          child: Text(
            'QUICK FILTER',
            style: TextStyle(
              fontSize: 11,
              fontWeight: FontWeight.bold,
              color: M3Colors.textMuted,
              letterSpacing: 1.0,
              fontFamily: 'monospace',
            ),
          ),
        ),
        const SizedBox(height: 6),
        _buildCategoryChips(provider),
        const SizedBox(height: 16),
        // Grid title
        Padding(
          padding: const EdgeInsets.symmetric(horizontal: 16),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(
                '${provider.selectedCategory.toUpperCase()} WALLPAPERS',
                style: const TextStyle(
                  fontSize: 11,
                  fontWeight: FontWeight.bold,
                  color: M3Colors.textMuted,
                  letterSpacing: 1.0,
                  fontFamily: 'monospace',
                ),
              ),
              Text(
                '${provider.wallpapers.length} items',
                style: const TextStyle(
                  fontSize: 9,
                  color: M3Colors.primary,
                  fontFamily: 'monospace',
                ),
              ),
            ],
          ),
        ),
        const SizedBox(height: 10),
        provider.wallpapers.isEmpty
            ? const SizedBox(
                height: 200,
                child: _EmptyStateFallback(),
              )
            : _buildWallpaperGrid(provider.wallpapers, cardHeight: 140),
      ],
    );
  }

  Widget _buildFeaturedCarousel(List<Wallpaper> featured) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Padding(
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 4),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              const Text(
                'FEATURED APPLE',
                style: TextStyle(
                  fontSize: 11,
                  fontWeight: FontWeight.bold,
                  color: M3Colors.textMuted,
                  letterSpacing: 1.0,
                  fontFamily: 'monospace',
                ),
              ),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                decoration: BoxDecoration(
                  color: M3Colors.primary.withOpacity(0.1),
                  borderRadius: BorderRadius.circular(4),
                ),
                child: const Text(
                  'OFFLINE',
                  style: TextStyle(
                    fontSize: 8,
                    color: M3Colors.primary,
                    fontWeight: FontWeight.bold,
                    fontFamily: 'monospace',
                  ),
                ),
              ),
            ],
          ),
        ),
        const SizedBox(height: 8),
        SizedBox(
          height: 175,
          child: ListView.builder(
            scrollDirection: Axis.horizontal,
            physics: const BouncingScrollPhysics(),
            padding: const EdgeInsets.symmetric(horizontal: 16),
            itemCount: featured.length,
            itemBuilder: (context, index) {
              final wp = featured[index];
              final isFav = Provider.of<WallpaperProvider>(context).isFavorite(wp.id);

              return GestureDetector(
                onTap: () {
                  setState(() {
                    _activeWallpaper = wp;
                    _zoomScale = 1.0;
                    _showApplyDialog = false;
                    _downloadState = wp.isOffline ? 'downloaded' : 'idle';
                  });
                },
                child: Container(
                  width: 110,
                  margin: const EdgeInsets.only(right: 12),
                  decoration: BoxDecoration(
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(color: Colors.black54, width: 0.5),
                  ),
                  child: ClipRRect(
                    borderRadius: BorderRadius.circular(12),
                    child: Stack(
                      fit: StackFit.expand,
                      children: [
                        _buildImage(wp),
                        // Dark overlay gradient
                        Container(
                          decoration: const BoxDecoration(
                            gradient: LinearGradient(
                              begin: Alignment.bottomCenter,
                              end: Alignment.topCenter,
                              colors: [
                                const Color(0xDD000000),
                                const Color(0x00000000),
                              ],
                            ),
                          ),
                        ),
                        // Text Overlay info
                        Positioned(
                          bottom: 8,
                          left: 8,
                          right: 8,
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              Text(
                                wp.title,
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                                style: const TextStyle(
                                  color: Colors.white,
                                  fontSize: 10,
                                  fontWeight: FontWeight.w500,
                                ),
                              ),
                              const SizedBox(height: 1),
                              Text(
                                wp.resolution,
                                style: const TextStyle(
                                  color: M3Colors.textMuted,
                                  fontSize: 8,
                                  fontFamily: 'monospace',
                                ),
                              ),
                            ],
                          ),
                        ),
                        // Floating Favorite Heart
                        Positioned(
                          top: 6,
                          right: 6,
                          child: GestureDetector(
                            onTap: () {
                              Provider.of<WallpaperProvider>(context, listen: false).toggleFavorite(wp.id);
                              _showToast(isFav ? "Removed from Favorites" : "Added to Favorites");
                            },
                            child: CircleAvatar(
                              backgroundColor: Colors.black.withOpacity(0.6),
                              radius: 11,
                              child: Icon(
                                isFav ? Icons.favorite : Icons.favorite_border,
                                color: isFav ? const Color(0xFFF43F5E) : M3Colors.textMuted,
                                size: 13,
                              ),
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              );
            },
          ),
        ),
      ],
    );
  }

  Widget _buildCategoryChips(WallpaperProvider provider) {
    final List<String> categories = const [
      "All",
      "Apple",
      "AMOLED",
      "Minimalist",
      "Cosmic Space",
      "Nature"
    ];

    return SizedBox(
      height: 32,
      child: ListView.builder(
        scrollDirection: Axis.horizontal,
        physics: const BouncingScrollPhysics(),
        padding: const EdgeInsets.symmetric(horizontal: 16),
        itemCount: categories.length,
        itemBuilder: (context, index) {
          final cat = categories[index];
          final isSelected = provider.selectedCategory == cat;

          return Padding(
            padding: const EdgeInsets.only(right: 6),
            child: Material(
              color: isSelected ? M3Colors.primary : M3Colors.surfaceVariant.withOpacity(0.35),
              borderRadius: BorderRadius.circular(16),
              child: InkWell(
                onTap: () => provider.setCategory(cat),
                borderRadius: BorderRadius.circular(16),
                child: Container(
                  decoration: BoxDecoration(
                    borderRadius: BorderRadius.circular(16),
                    border: Border.all(
                      color: isSelected ? M3Colors.primary : M3Colors.surfaceVariant,
                      width: 1,
                    ),
                  ),
                  padding: const EdgeInsets.symmetric(horizontal: 12),
                  alignment: Alignment.center,
                  child: Text(
                    cat,
                    style: TextStyle(
                      color: isSelected ? M3Colors.onPrimary : M3Colors.textMuted,
                      fontWeight: isSelected ? FontWeight.bold : FontWeight.normal,
                      fontSize: 10,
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

  // --- CATEGORIES TAB ---
  Widget _buildCategoriesTab(WallpaperProvider provider) {
    final List<Map<String, dynamic>> categories = [
      {
        "name": "Apple",
        "bgImg": "assets/wallpapers/apple_minimalist.png",
      },
      {
        "name": "AMOLED",
        "bgImg": "assets/wallpapers/amoled_neon.png",
      },
      {
        "name": "Minimalist",
        "bgImg": "assets/wallpapers/pastel_fluid.png",
      },
      {
        "name": "Cosmic Space",
        "bgImg": "assets/wallpapers/cosmic_galaxy.png",
      },
      {
        "name": "Nature",
        "bgImg": "https://picsum.photos/seed/nature_mountain/600/300",
      },
    ];

    // Read full count of wallpapers mapping from Provider
    return ListView(
      physics: const BouncingScrollPhysics(),
      padding: EdgeInsets.zero,
      children: [
        _buildTopHeader('Curated Themes', 'Browse Categories'),
        Padding(
          padding: const EdgeInsets.symmetric(horizontal: 16),
          child: Column(
            children: categories.map((cat) {
              final String name = cat["name"];
              final String bgImg = cat["bgImg"];
              
              // Count from unfiltered total matching category
              final count = provider.allWallpapers.where((w) => name == 'All' || w.category == name).length;

              return Container(
                height: 56,
                margin: const EdgeInsets.only(bottom: 10),
                decoration: BoxDecoration(
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(color: M3Colors.surfaceVariant, width: 1),
                ),
                child: ClipRRect(
                  borderRadius: BorderRadius.circular(12),
                  child: Stack(
                    children: [
                      // BG image with opacity
                      Positioned.fill(
                        child: bgImg.startsWith('assets') 
                            ? Image.asset(bgImg, fit: BoxFit.cover, opacity: const AlwaysStoppedAnimation(0.35))
                            : Image.network(bgImg, fit: BoxFit.cover, opacity: const AlwaysStoppedAnimation(0.35)),
                      ),
                      // Dark Overlay
                      Positioned.fill(
                        child: Container(color: const Color(0xFF1C1B1F).withOpacity(0.65)),
                      ),
                      // Card details Row
                      Positioned.fill(
                        child: Material(
                          color: Colors.transparent,
                          child: InkWell(
                            onTap: () {
                              provider.setCategory(name);
                              setState(() {
                                _currentTabIndex = 0; // go back home (Home tab index)
                              });
                            },
                            borderRadius: BorderRadius.circular(12),
                            child: Padding(
                              padding: const EdgeInsets.symmetric(horizontal: 16),
                              child: Row(
                                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                children: [
                                  Column(
                                    crossAxisAlignment: CrossAxisAlignment.start,
                                    mainAxisAlignment: MainAxisAlignment.center,
                                    children: [
                                      Text(
                                        name,
                                        style: const TextStyle(
                                          fontSize: 12,
                                          fontWeight: FontWeight.bold,
                                          color: M3Colors.text,
                                        ),
                                      ),
                                      const SizedBox(height: 1),
                                      const Text(
                                        'Material Series',
                                        style: TextStyle(
                                          fontSize: 9,
                                          color: M3Colors.textMuted,
                                          fontFamily: 'monospace',
                                        ),
                                      ),
                                    ],
                                  ),
                                  Container(
                                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                                    decoration: BoxDecoration(
                                      color: M3Colors.surface,
                                      borderRadius: BorderRadius.circular(12),
                                      border: Border.all(color: M3Colors.surfaceVariant.withOpacity(0.4)),
                                    ),
                                    child: Text(
                                      '$count',
                                      style: const TextStyle(
                                        fontSize: 10,
                                        color: M3Colors.primary,
                                        fontFamily: 'monospace',
                                      ),
                                    ),
                                  ),
                                ],
                              ),
                            ),
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              );
            }).toList(),
          ),
        ),
      ],
    );
  }

  // --- SEARCH TAB ---
  Widget _buildSearchTab(WallpaperProvider provider) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        _buildTopHeader('Explore Design', 'Find Wallpapers'),
        // Text field container
        Padding(
          padding: const EdgeInsets.symmetric(horizontal: 16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              TextField(
                controller: _searchController,
                style: const TextStyle(color: M3Colors.text, fontSize: 11),
                decoration: InputDecoration(
                  hintText: 'Search abstract, apple, stars...',
                  hintStyle: TextStyle(color: M3Colors.textMuted.withOpacity(0.65), fontSize: 11),
                  prefixIcon: const Icon(Icons.search, color: M3Colors.textMuted, size: 16),
                  suffixIcon: _searchController.text.isNotEmpty
                      ? GestureDetector(
                          onTap: () {
                            _searchController.clear();
                            FocusScope.of(context).unfocus();
                          },
                          child: const Icon(Icons.close, color: M3Colors.textMuted, size: 16),
                        )
                      : null,
                  filled: true,
                  fillColor: M3Colors.surface,
                  contentPadding: const EdgeInsets.symmetric(vertical: 8),
                  border: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(12),
                    borderSide: const BorderSide(color: M3Colors.surfaceVariant),
                  ),
                  enabledBorder: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(12),
                    borderSide: const BorderSide(color: M3Colors.surfaceVariant),
                  ),
                  focusedBorder: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(12),
                    borderSide: const BorderSide(color: M3Colors.primary, width: 1.5),
                  ),
                ),
              ),
              const SizedBox(height: 16),
              if (_searchController.text.isNotEmpty) ...[
                Text(
                  'Search Results for "${_searchController.text}"'.toUpperCase(),
                  style: const TextStyle(
                    fontSize: 10,
                    fontWeight: FontWeight.bold,
                    color: M3Colors.primary,
                    letterSpacing: 1.2,
                    fontFamily: 'monospace',
                  ),
                ),
                const SizedBox(height: 10),
              ],
            ],
          ),
        ),
        // Search Grid
        Expanded(
          child: _searchController.text.isEmpty
              ? Center(
                  child: Padding(
                    padding: const EdgeInsets.symmetric(horizontal: 32),
                    child: Column(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        Container(
                          width: 48,
                          height: 48,
                          decoration: BoxDecoration(
                            color: M3Colors.surfaceVariant.withOpacity(0.2),
                            shape: BoxShape.circle,
                            border: Border.all(color: M3Colors.surfaceVariant.withOpacity(0.4)),
                          ),
                          child: Icon(
                            Icons.search,
                            color: M3Colors.primary.withOpacity(0.8),
                            size: 20,
                          ),
                        ),
                        const SizedBox(height: 12),
                        const Text(
                          'Search Wallpaper Database',
                          style: TextStyle(
                            color: Colors.white,
                            fontSize: 12,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                        const SizedBox(height: 4),
                        const Text(
                          'Type in the search box to find your offline assets or newly uploaded GitHub wallpapers.',
                          textAlign: TextAlign.center,
                          style: TextStyle(
                            color: M3Colors.textMuted,
                            fontSize: 9,
                            height: 1.4,
                          ),
                        ),
                      ],
                    ),
                  ),
                )
              : provider.wallpapers.isEmpty
                  ? const _EmptyStateFallback()
                  : _buildWallpaperGrid(provider.wallpapers, cardHeight: 125, isSearchTab: true),
        ),
      ],
    );
  }

  // --- FAVORITES TAB ---
  Widget _buildFavoritesTab(WallpaperProvider provider) {
    final favs = provider.favoriteWallpapers;

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        _buildTopHeader('Saved Library', 'Your Favorites'),
        Expanded(
          child: favs.isEmpty
              ? Center(
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Icon(
                        Icons.favorite_border_rounded,
                        size: 36,
                        color: M3Colors.surfaceVariant,
                      ),
                      const SizedBox(height: 12),
                      const Text(
                        'No favorites saved yet. Hit the heart on any wallpaper!',
                        textAlign: TextAlign.center,
                        style: TextStyle(
                          color: M3Colors.textMuted,
                          fontSize: 11,
                        ),
                      ),
                    ],
                  ),
                )
              : _buildWallpaperGrid(favs, cardHeight: 140),
        ),
      ],
    );
  }

  // --- WALLPAPER GRID WORK ---
  Widget _buildWallpaperGrid(List<Wallpaper> wallpapers, {required double cardHeight, bool isSearchTab = false}) {
    final bool useShrinkWrap = _currentTabIndex == 0;
    return GridView.builder(
      shrinkWrap: useShrinkWrap,
      physics: useShrinkWrap ? const NeverScrollableScrollPhysics() : const BouncingScrollPhysics(),
      padding: const EdgeInsets.fromLTRB(16, 0, 16, 16),
      itemCount: wallpapers.length,
      gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(
        crossAxisCount: 2,
        childAspectRatio: cardHeight == 125 ? 0.72 : 0.68,
        mainAxisSpacing: 12,
        crossAxisSpacing: 12,
      ),
      itemBuilder: (context, index) {
        final wp = wallpapers[index];
        final isFav = Provider.of<WallpaperProvider>(context).isFavorite(wp.id);

        return GestureDetector(
          onTap: () {
            setState(() {
              _activeWallpaper = wp;
              _zoomScale = 1.0;
              _showApplyDialog = false;
              _downloadState = wp.isOffline ? 'downloaded' : 'idle';
            });
          },
          child: Container(
            decoration: BoxDecoration(
              borderRadius: BorderRadius.circular(12),
              border: Border.all(color: Colors.black45, width: 0.5),
            ),
            child: ClipRRect(
              borderRadius: BorderRadius.circular(12),
              child: Stack(
                fit: StackFit.expand,
                children: [
                  _buildImage(wp),
                  // Bottom visual gradient overlay
                  Positioned.fill(
                    child: Container(
                      decoration: const BoxDecoration(
                        gradient: LinearGradient(
                          begin: Alignment.bottomCenter,
                          end: Alignment.topCenter,
                          colors: [
                            const Color(0xDD000000),
                            const Color(0x00000000),
                          ],
                        ),
                      ),
                    ),
                  ),
                  // Details inside layout
                  Positioned(
                    bottom: 8,
                    left: 8,
                    right: 8,
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        if (!isSearchTab)
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 5, vertical: 2),
                            margin: const EdgeInsets.only(bottom: 4),
                            decoration: BoxDecoration(
                              color: Colors.black.withOpacity(0.65),
                              borderRadius: BorderRadius.circular(4),
                              border: Border.all(color: M3Colors.surfaceVariant.withOpacity(0.3)),
                            ),
                            child: Text(
                              wp.isOffline ? "BUNDLED" : "ONLINE",
                              style: const TextStyle(
                                color: M3Colors.primary,
                                fontSize: 7,
                                fontWeight: FontWeight.bold,
                                letterSpacing: 1.2,
                                fontFamily: 'monospace',
                              ),
                            ),
                          ),
                        Text(
                          wp.title,
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: const TextStyle(
                            color: Colors.white,
                            fontSize: 9,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                        if (isSearchTab) ...[
                          const SizedBox(height: 1),
                          Text(
                            wp.category,
                            style: const TextStyle(
                              color: M3Colors.primary,
                              fontSize: 8,
                              fontFamily: 'monospace',
                            ),
                          ),
                        ],
                      ],
                    ),
                  ),
                  // Favorite floating button
                  Positioned(
                    top: 6,
                    right: 6,
                    child: GestureDetector(
                      onTap: () {
                        Provider.of<WallpaperProvider>(context, listen: false).toggleFavorite(wp.id);
                        _showToast(isFav ? "Removed from Favorites" : "Added to Favorites");
                      },
                      child: CircleAvatar(
                        backgroundColor: Colors.black.withOpacity(0.6),
                        radius: 11,
                        child: Icon(
                          isFav ? Icons.favorite : Icons.favorite_border,
                          color: isFav ? const Color(0xFFF43F5E) : M3Colors.textMuted,
                          size: 13,
                        ),
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),
        );
      },
    );
  }

  // --- FULL SCREEN PREVIEW OVERLAY VIEW ---
  Widget _buildFullScreenPreview() {
    final wp = _activeWallpaper!;
    final isFav = Provider.of<WallpaperProvider>(context).isFavorite(wp.id);

    return Scaffold(
      backgroundColor: Colors.black,
      body: Stack(
        fit: StackFit.expand,
        children: [
          // Zoomable Center canvas
          Center(
            child: Transform.scale(
              scale: _zoomScale,
              child: SizedBox(
                width: double.infinity,
                height: double.infinity,
                child: _buildImage(wp),
              ),
            ),
          ),

          // High-contrast translucent top bar widgets
          Positioned(
            top: 40,
            left: 16,
            right: 16,
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                // Back button
                GestureDetector(
                  onTap: () {
                    setState(() {
                      _activeWallpaper = null;
                      _zoomScale = 1.0;
                    });
                  },
                  child: CircleAvatar(
                    backgroundColor: M3Colors.bg.withOpacity(0.7),
                    radius: 18,
                    child: Container(
                      decoration: BoxDecoration(
                        shape: BoxShape.circle,
                        border: Border.all(color: M3Colors.surfaceVariant.withOpacity(0.4)),
                      ),
                      child: const Center(
                        child: Icon(
                          Icons.chevron_left,
                          color: M3Colors.text,
                          size: 18,
                        ),
                      ),
                    ),
                  ),
                ),
                // Zoom scale status
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                  decoration: BoxDecoration(
                    color: M3Colors.bg.withOpacity(0.85),
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(color: M3Colors.surfaceVariant.withOpacity(0.3)),
                  ),
                  child: Text(
                    'SCALE: ${_zoomScale.toStringAsFixed(1)}X',
                    style: const TextStyle(
                      color: M3Colors.primary,
                      fontSize: 8,
                      fontWeight: FontWeight.bold,
                      fontFamily: 'monospace',
                    ),
                  ),
                ),
                // Favorite heart action button
                GestureDetector(
                  onTap: () {
                    Provider.of<WallpaperProvider>(context, listen: false).toggleFavorite(wp.id);
                    _showToast(isFav ? "Removed from Favorites" : "Added to Favorites");
                  },
                  child: CircleAvatar(
                    backgroundColor: M3Colors.bg.withOpacity(0.7),
                    radius: 18,
                    child: Container(
                      decoration: BoxDecoration(
                        shape: BoxShape.circle,
                        border: Border.all(color: M3Colors.surfaceVariant.withOpacity(0.4)),
                      ),
                      child: Center(
                        child: Icon(
                          isFav ? Icons.favorite : Icons.favorite_border,
                          color: isFav ? const Color(0xFFF43F5E) : M3Colors.text,
                          size: 16,
                        ),
                      ),
                    ),
                  ),
                ),
              ],
            ),
          ),

          // Bottom Control Deck Frame
          Positioned(
            bottom: 0,
            left: 0,
            right: 0,
            child: Container(
              color: M3Colors.surface.withOpacity(0.95),
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
              child: SafeArea(
                top: false,
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    // Text Metadata Row
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      crossAxisAlignment: CrossAxisAlignment.center,
                      children: [
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              Text(
                                wp.title,
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                                style: const TextStyle(
                                  fontSize: 12,
                                  fontWeight: FontWeight.bold,
                                  color: Colors.white,
                                ),
                              ),
                              const SizedBox(height: 1),
                              Text(
                                'By ${wp.author}',
                                style: const TextStyle(
                                  fontSize: 9,
                                  color: M3Colors.textMuted,
                                  fontFamily: 'monospace',
                                ),
                              ),
                            ],
                          ),
                        ),
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                          decoration: BoxDecoration(
                            color: wp.isOffline 
                                ? const Color(0xFF0F2618)
                                : M3Colors.primary.withOpacity(0.15),
                            borderRadius: BorderRadius.circular(10),
                            border: Border.all(
                              color: wp.isOffline 
                                  ? const Color(0xFF1E4620).withOpacity(0.3)
                                  : M3Colors.primary.withOpacity(0.3)
                            ),
                          ),
                          child: Text(
                            wp.isOffline ? 'OFFLINE ASSET' : 'ONLINE LINK',
                            style: TextStyle(
                              fontSize: 8,
                              color: wp.isOffline ? const Color(0xFF81C784) : M3Colors.primary,
                              fontWeight: FontWeight.bold,
                              fontFamily: 'monospace',
                            ),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 8),

                    // Simulated Zoom Slider Row
                    Padding(
                      padding: const EdgeInsets.symmetric(vertical: 2),
                      child: Row(
                        children: [
                          const Icon(Icons.zoom_in, size: 12, color: M3Colors.textMuted),
                          Expanded(
                            child: SliderTheme(
                              data: SliderTheme.of(context).copyWith(
                                thumbColor: M3Colors.primary,
                                activeTrackColor: M3Colors.primary,
                                inactiveTrackColor: Colors.black26,
                                thumbShape: const RoundSliderThumbShape(enabledThumbRadius: 6),
                                trackHeight: 2,
                              ),
                              child: Slider(
                                min: 1.0,
                                max: 3.0,
                                value: _zoomScale,
                                onChanged: (value) {
                                  setState(() {
                                    _zoomScale = value;
                                  });
                                },
                              ),
                            ),
                          ),
                          const Text(
                            'Zoom',
                            style: TextStyle(
                              fontSize: 8,
                              color: M3Colors.textMuted,
                              fontFamily: 'monospace',
                            ),
                          ),
                        ],
                      ),
                    ),
                    const Divider(color: Colors.white24, height: 12),

                    // Actions Grid
                    Row(
                      children: [
                        // Cache controller
                        Expanded(
                          child: OutlinedButton(
                            style: OutlinedButton.styleFrom(
                              backgroundColor: _downloadState == 'downloaded'
                                  ? const Color(0xFF0F2618).withOpacity(0.4)
                                  : _downloadState == 'downloading'
                                  ? M3Colors.primary.withOpacity(0.1)
                                  : M3Colors.surface,
                              side: BorderSide(
                                color: _downloadState == 'downloaded'
                                    ? const Color(0xFF1E4620)
                                    : M3Colors.surfaceVariant
                              ),
                              shape: RoundedRectangleBorder(
                                borderRadius: BorderRadius.circular(10),
                              ),
                              padding: const EdgeInsets.symmetric(vertical: 10),
                            ),
                            onPressed: () => _triggerDownloadCache(wp),
                            child: Row(
                              mainAxisAlignment: MainAxisAlignment.center,
                              children: [
                                if (_downloadState == 'downloaded') ...[
                                  const Icon(Icons.check, size: 10, color: Color(0xFF81C784)),
                                  const SizedBox(width: 4),
                                  const Text('Cached 100%', style: TextStyle(color: Color(0xFF81C784), fontSize: 9, fontFamily: 'monospace')),
                                ] else if (_downloadState == 'downloading') ...[
                                  SizedBox(
                                    width: 10,
                                    height: 10,
                                    child: CircularProgressIndicator(
                                      strokeWidth: 1.5,
                                      value: _downloadProgress / 100.0,
                                      valueColor: const AlwaysStoppedAnimation<Color>(M3Colors.primary),
                                    ),
                                  ),
                                  const SizedBox(width: 4),
                                  Text('$_downloadProgress%', style: const TextStyle(color: M3Colors.primary, fontSize: 9, fontFamily: 'monospace')),
                                ] else ...[
                                  const Icon(Icons.download, size: 10, color: M3Colors.text),
                                  const SizedBox(width: 4),
                                  const Text('Download Cache', style: TextStyle(color: M3Colors.text, fontSize: 9, fontFamily: 'monospace')),
                                ],
                              ],
                            ),
                          ),
                        ),
                        const SizedBox(width: 8),

                        // Apply screen trigger
                        Expanded(
                          child: ElevatedButton(
                            style: ElevatedButton.styleFrom(
                              backgroundColor: _downloadState == 'downloaded' 
                                  ? M3Colors.primary 
                                  : M3Colors.surfaceVariant.withOpacity(0.3),
                              foregroundColor: _downloadState == 'downloaded'
                                  ? M3Colors.onPrimary
                                  : M3Colors.textMuted.withOpacity(0.4),
                              shape: RoundedRectangleBorder(
                                borderRadius: BorderRadius.circular(10),
                                side: BorderSide(
                                  color: _downloadState == 'downloaded'
                                      ? M3Colors.primary
                                      : M3Colors.surfaceVariant.withOpacity(0.1)
                                ),
                              ),
                              padding: const EdgeInsets.symmetric(vertical: 10),
                              elevation: 0,
                            ),
                            onPressed: _downloadState == 'downloaded'
                                ? () {
                                    setState(() {
                                      _showApplyDialog = true;
                                    });
                                  }
                                : () {
                                    _showToast('Please cache wallpaper first');
                                  },
                            child: const Row(
                              mainAxisAlignment: MainAxisAlignment.center,
                              children: [
                                Icon(Icons.smartphone, size: 10),
                                SizedBox(width: 4),
                                Text('Apply Screen', style: TextStyle(fontSize: 9, fontWeight: FontWeight.bold)),
                              ],
                            ),
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
            ),
          ),

          // Apply Targets Overlay selector dialog list
          if (_showApplyDialog)
            _buildApplySelectorDialog(),
        ],
      ),
    );
  }

  Widget _buildApplySelectorDialog() {
    return Positioned.fill(
      child: Container(
        color: Colors.black.withOpacity(0.75),
        alignment: Alignment.bottomCenter,
        padding: const EdgeInsets.all(16),
        child: SafeArea(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Container(
                decoration: BoxDecoration(
                  color: M3Colors.surface,
                  borderRadius: BorderRadius.circular(16),
                  border: Border.all(color: M3Colors.surfaceVariant),
                ),
                padding: const EdgeInsets.all(16),
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        const Text(
                          'Set Wallpaper',
                          style: TextStyle(
                            fontSize: 12,
                            fontWeight: FontWeight.bold,
                            color: Colors.white,
                          ),
                        ),
                        GestureDetector(
                          onTap: () {
                            setState(() {
                              _showApplyDialog = false;
                            });
                          },
                          child: const Icon(
                            Icons.close,
                            color: M3Colors.textMuted,
                            size: 14,
                          ),
                        ),
                      ],
                    ),
                    const Divider(color: Colors.white24, height: 16),
                    
                    // Column of buttons
                    _buildApplyOptionButton(
                      icon: Icons.wallpaper_outlined,
                      label: 'Apply to Home Screen',
                      onPressed: () => _setWallpaperAction(1, 'Home Screen'),
                    ),
                    const SizedBox(height: 6),

                    _buildApplyOptionButton(
                      icon: Icons.lock_outline,
                      label: 'Apply to Lock Screen',
                      onPressed: () => _setWallpaperAction(2, 'Lock Screen'),
                    ),
                    const SizedBox(height: 6),

                    _buildApplyOptionButton(
                      icon: Icons.monitor_outlined,
                      label: 'Apply to Both Screens',
                      onPressed: () => _setWallpaperAction(3, 'Both Screens'),
                    ),
                    const SizedBox(height: 12),

                    // Cancel
                    OutlinedButton(
                      style: OutlinedButton.styleFrom(
                        backgroundColor: M3Colors.bg,
                        padding: const EdgeInsets.symmetric(vertical: 8),
                        side: const BorderSide(color: Colors.white10),
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(8),
                        ),
                      ),
                      onPressed: () {
                        setState(() {
                          _showApplyDialog = false;
                        });
                      },
                      child: const Text(
                        'Cancel',
                        style: TextStyle(
                          color: M3Colors.textMuted,
                          fontSize: 9,
                          fontFamily: 'monospace',
                        ),
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 8),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildApplyOptionButton({
    required IconData icon,
    required String label,
    required VoidCallback onPressed,
  }) {
    return InkWell(
      onTap: onPressed,
      borderRadius: BorderRadius.circular(8),
      child: Container(
        decoration: BoxDecoration(
          color: M3Colors.bg.withOpacity(0.6),
          borderRadius: BorderRadius.circular(8),
          border: Border.all(color: M3Colors.surfaceVariant),
        ),
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
        child: Row(
          children: [
            Icon(icon, size: 14, color: M3Colors.primary),
            const SizedBox(width: 10),
            Text(
              label,
              style: const TextStyle(
                color: M3Colors.text,
                fontSize: 10,
              ),
            ),
          ],
        ),
      ),
    );
  }

  // --- IMAGES RENDERING ---
  Widget _buildImage(Wallpaper wp) {
    if (wp.isOffline) {
      // Check if this is one of our 4 bundled wallpapers
      final isBundled = wp.imageUrl == "assets/wallpapers/apple_minimalist.png" ||
                        wp.imageUrl == "assets/wallpapers/amoled_neon.png" ||
                        wp.imageUrl == "assets/wallpapers/pastel_fluid.png" ||
                        wp.imageUrl == "assets/wallpapers/cosmic_galaxy.png";
      
      if (isBundled) {
        return Image.asset(
          wp.imageUrl,
          fit: BoxFit.cover,
          errorBuilder: (context, error, stackTrace) => _buildNetworkFallback(wp),
        );
      } else {
        return _buildNetworkFallback(wp);
      }
    } else {
      return Image.network(
        wp.imageUrl,
        fit: BoxFit.cover,
        errorBuilder: (context, error, stackTrace) => Container(
          color: M3Colors.surfaceVariant,
          child: const Icon(
            Icons.broken_image,
            color: Colors.white24,
            size: 20,
          ),
        ),
        loadingBuilder: (context, child, loadingProgress) {
          if (loadingProgress == null) return child;
          return Container(
            color: M3Colors.surface,
            child: const Center(
              child: SizedBox(
                width: 14,
                height: 14,
                child: CircularProgressIndicator(
                  strokeWidth: 1.5,
                  valueColor: AlwaysStoppedAnimation<Color>(M3Colors.primary),
                ),
              ),
            ),
          );
        },
      );
    }
  }

  Widget _buildNetworkFallback(Wallpaper wp) {
    // Generate beautiful portrait fallback placeholder from picsum of exactly matching dimensions
    final seed = wp.title.toLowerCase().replaceAll(RegExp(r'[^a-z0-9]'), '_');
    final String fallbackUrl = "https://picsum.photos/seed/$seed/1080/1920";
    
    return Image.network(
      fallbackUrl,
      fit: BoxFit.cover,
      errorBuilder: (context, error, stackTrace) => Container(
        color: M3Colors.surfaceVariant,
        child: const Icon(
          Icons.broken_image,
          color: Colors.white24,
          size: 20,
        ),
      ),
      loadingBuilder: (context, child, loadingProgress) {
        if (loadingProgress == null) return child;
        return Container(
          color: M3Colors.surface,
          child: const Center(
            child: SizedBox(
              width: 14,
              height: 14,
              child: CircularProgressIndicator(
                strokeWidth: 1.5,
                valueColor: AlwaysStoppedAnimation<Color>(M3Colors.primary),
              ),
            ),
          ),
        );
      },
    );
  }

  // --- NAVIGATION BAR WORK ---
  Widget _buildBottomNavigationBar() {
    return Container(
      decoration: const BoxDecoration(
        border: Border(
          top: BorderSide(
            color: Color(0x9949454F),
            width: 0.5,
          ),
        ),
      ),
      child: BottomNavigationBar(
        currentIndex: _currentTabIndex,
        onTap: (index) {
          setState(() {
            _currentTabIndex = index;
            // Clear search when switching tabs (unless going to search itself)
            if (index != 2) {
              _searchController.clear();
            }
          });
        },
        backgroundColor: M3Colors.surface.withOpacity(0.9),
        selectedItemColor: M3Colors.primary,
        unselectedItemColor: M3Colors.textMuted,
        type: BottomNavigationBarType.fixed,
        elevation: 0,
        selectedLabelStyle: const TextStyle(
          fontSize: 8,
          fontWeight: FontWeight.bold,
          letterSpacing: 0.5,
        ),
        unselectedLabelStyle: const TextStyle(
          fontSize: 7.5,
          letterSpacing: 0.5,
        ),
        items: const [
          BottomNavigationBarItem(
            icon: Padding(
              padding: EdgeInsets.only(bottom: 2),
              child: Icon(Icons.home_outlined, size: 16),
            ),
            activeIcon: Padding(
              padding: EdgeInsets.only(bottom: 2),
              child: Icon(Icons.home_rounded, size: 16),
            ),
            label: 'Home',
          ),
          BottomNavigationBarItem(
            icon: Padding(
              padding: EdgeInsets.only(bottom: 2),
              child: Icon(Icons.layers_outlined, size: 16),
            ),
            activeIcon: Padding(
              padding: EdgeInsets.only(bottom: 2),
              child: Icon(Icons.layers_rounded, size: 16),
            ),
            label: 'Categories',
          ),
          BottomNavigationBarItem(
            icon: Padding(
              padding: EdgeInsets.only(bottom: 2),
              child: Icon(Icons.search_outlined, size: 16),
            ),
            activeIcon: Padding(
              padding: EdgeInsets.only(bottom: 2),
              child: Icon(Icons.search_rounded, size: 16),
            ),
            label: 'Search',
          ),
          BottomNavigationBarItem(
            icon: Padding(
              padding: EdgeInsets.only(bottom: 2),
              child: Icon(Icons.favorite_outline_rounded, size: 16),
            ),
            activeIcon: Padding(
              padding: EdgeInsets.only(bottom: 2),
              child: Icon(Icons.favorite_rounded, size: 16),
            ),
            label: 'Favorites',
          ),
        ],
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
          const Icon(
            Icons.image_search_rounded,
            size: 36,
            color: Color(0x66CAC4D0),
          ),
          const SizedBox(height: 12),
          const Text(
            'No matching wallpapers discovered',
            style: TextStyle(
              color: M3Colors.textMuted,
              fontSize: 12,
              fontWeight: FontWeight.bold,
            ),
          ),
          const SizedBox(height: 4),
          const Text(
            'Refine your query or check category parameters',
            style: TextStyle(
              color: Color(0x99CAC4D0),
              fontSize: 10,
            ),
          ),
        ],
      ),
    );
  }
}
