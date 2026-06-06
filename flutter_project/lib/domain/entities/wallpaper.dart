class Wallpaper {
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
}