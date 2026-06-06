import 'package:flutter/material.dart';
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
          primary: Color(0xFFD0BCFF), // Material 3 Lavender/Indigo
          secondary: Color(0xFFCCC2DC), 
          surface: Color(0xFF25232A), // M3 Surface
          background: Color(0xFF1C1B1F), // M3 Background
          onPrimary: Color(0xFF381E72),
          onSecondary: Color(0xFF332D41),
          onSurface: Color(0xFFE6E1E5),
        ),
        scaffoldBackgroundColor: const Color(0xFF1C1B1F),
        appBarTheme: const AppBarTheme(
          backgroundColor: Color(0xFF1C1B1F),
          elevation: 0,
          centerTitle: true,
          titleTextStyle: TextStyle(
            fontSize: 20,
            fontWeight: FontWeight.bold,
            letterSpacing: 1.2,
            color: Color(0xFFE6E1E5),
          ),
        ),
        cardTheme: CardTheme(
          color: const Color(0xFF25232A),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(12),
          ),
          elevation: 4,
        ),
      ),
      home: const HomeScreen(),
    );
  }
}