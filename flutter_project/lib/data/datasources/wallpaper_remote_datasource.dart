import 'dart:convert';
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
        imageUrl: "${fallbackBaseUrl}apple_m1_lavender.png",
        author: "GitHub Remote Repository",
        resolution: "1080 x 1920",
        downloadsCount: 1205
      ),
      WallpaperModel(
        id: "wp_006",
        title: "Obsidian Deep Contrast",
        category: "AMOLED",
        isOffline: false,
        imageUrl: "${fallbackBaseUrl}obsidian_deep_contrast.png",
        author: "GitHub Remote Repository",
        resolution: "1080 x 1920",
        downloadsCount: 2840
      ),
      WallpaperModel(
        id: "wp_007",
        title: "Sand Dune Pastel Dream",
        category: "Minimalist",
        isOffline: false,
        imageUrl: "${fallbackBaseUrl}sand_dune_pastel_dream.png",
        author: "GitHub Remote Repository",
        resolution: "1080 x 1920",
        downloadsCount: 1543
      ),
      WallpaperModel(
        id: "wp_008",
        title: "Orion Nebula Glow",
        category: "Cosmic Space",
        isOffline: false,
        imageUrl: "${fallbackBaseUrl}orion_nebula_glow.png",
        author: "GitHub Remote Repository",
        resolution: "1080 x 1920",
        downloadsCount: 3012
      ),
      WallpaperModel(
        id: "wp_009",
        title: "Mountain Mist Golden Hour",
        category: "Nature",
        isOffline: false,
        imageUrl: "${fallbackBaseUrl}mountain_mist_golden_hour.png",
        author: "GitHub Remote Repository",
        resolution: "1080 x 1920",
        downloadsCount: 1980
      ),
      WallpaperModel(
        id: "wp_010",
        title: "Autumn Leaves Warm",
        category: "Nature",
        isOffline: false,
        imageUrl: "${fallbackBaseUrl}autumn_leaves_warm.png",
        author: "GitHub Remote Repository",
        resolution: "1080 x 1920",
        downloadsCount: 981
      ),
      WallpaperModel(
        id: "wp_011",
        title: "Ventura Dynamic Light",
        category: "Apple",
        isOffline: false,
        imageUrl: "${fallbackBaseUrl}apple_ventura_dynamic_light.png",
        author: "GitHub Remote Repository",
        resolution: "1080 x 1920",
        downloadsCount: 4122
      ),
      WallpaperModel(
        id: "wp_012",
        title: "Cyber City Grid",
        category: "AMOLED",
        isOffline: false,
        imageUrl: "${fallbackBaseUrl}cyber_city_grid.png",
        author: "GitHub Remote Repository",
        resolution: "1080 x 1920",
        downloadsCount: 2315
      )
    ];
  }
}