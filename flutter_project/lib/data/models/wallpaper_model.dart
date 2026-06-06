import '../../domain/entities/wallpaper.dart';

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
}