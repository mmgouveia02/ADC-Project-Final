import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'utils/session_notifier.dart';

import 'screens/welcome_screen.dart';
import 'screens/login_screen.dart';
import 'screens/register_screen.dart';
import 'screens/home/home_screen.dart';
import 'package:mobile/screens/home/home_1_screen.dart';
import 'package:mobile/screens/home/home_2_screen.dart';
import 'package:mobile/screens/home/home_3_screen.dart';
import 'screens/settings/settings_screen.dart';
import 'screens/settings/profile_settings_screen.dart';
import 'screens/settings/ai_chat_screen.dart';
import 'screens/dashboard/dashboard_screen.dart';
import 'screens/settings/admin/admin_panel_screen.dart';
import 'screens/settings/profile_info_screen.dart';
import 'screens/settings/change_password_screen.dart';
import 'screens/settings/delete_account_screen.dart';
import 'screens/settings/partner_panel/partner_panel_screen.dart';
import 'screens/settings/partner_panel/partner_1_screen.dart';
import 'screens/settings/partner_panel/partner_2_screen.dart';
import 'screens/logo_screen.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();

  final sessionNotifier = SessionNotifier();
  await sessionNotifier.loadFromPrefs();

  runApp(
    ChangeNotifierProvider.value(
      value: sessionNotifier,
      child: const MyApp(),
    ),
  );
}

class MyApp extends StatelessWidget {
  const MyApp({super.key});

  @override
  Widget build(BuildContext context) {
    final session = context.watch<SessionNotifier>().session;

    return MaterialApp(
      title: 'Watch Tower',
      theme: ThemeData.from(
        colorScheme: ColorScheme.fromSeed(seedColor: Colors.green),
      ),
      home: const LogoScreen(),
      routes: {
        '/logo':               (_) => const LogoScreen(),
        '/login':              (_) => const LoginScreen(),
        '/register':           (_) => const RegisterScreen(),
        '/home':               (_) => const HomeScreen(),
        '/settings':           (_) => const SettingsScreen(),
        '/settings/dashboard': (_) => const DashboardScreen(),
        '/settings/ai-chat':   (_) => const AiChatScreen(),
        '/settings/admin':     (_) => const AdminPanelScreen(),
        '/settings/profile':   (_) => const ProfileSettingsScreen(),
        '/profile_info':       (_) => const ProfileInfoScreen(),
        '/change_password':    (_) => const ChangePasswordScreen(),
        '/delete_account':     (_) => const DeleteAccountScreen(),
        '/dashboard':          (_) => const DashboardScreen(),
        '/adminPanel':         (_) => const AdminPanelScreen(),
        '/home_1_screen':      (_) => const Home1Screen(),
        '/home_2_screen':      (_) => const Home2Screen(),
        '/home_3_screen':      (_) => const Home3Screen(),
        '/partner_panel':      (_) => const PartnerPanelScreen(),
        '/partner_1_screen':   (_) => const Partner1Screen(),
        '/partner_2_screen':   (_) => const Partner2Screen(),


      },
    );
  }
}
