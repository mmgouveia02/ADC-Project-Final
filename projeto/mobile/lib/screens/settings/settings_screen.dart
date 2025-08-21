import 'package:flutter/material.dart';
import 'package:mobile/screens/settings/admin/admin_panel_screen.dart';
import 'package:mobile/screens/settings/partner_panel/partner_panel_screen.dart';
import 'package:provider/provider.dart';
import '../../utils/session_notifier.dart';
import '../home/home_screen.dart';
import 'profile_settings_screen.dart';
import '../dashboard/dashboard_screen.dart';
import 'ai_chat_screen.dart';
import 'admin/admin_panel_screen.dart';

class SettingsScreen extends StatelessWidget {
  const SettingsScreen({super.key});

  static const _green = Color(0xFF00A25B);

  @override
  Widget build(BuildContext context) {
    final theme   = Theme.of(context);
    final session = context.watch<SessionNotifier>().session!;
    final username = session.username;
    final role     = session.role;

    return Scaffold(
      appBar: AppBar(
        leading: Padding(
          padding: const EdgeInsets.only(left: 16),
          child: Image.asset('assets/images/logo.png', width: 32, height: 32),
        ),
        title: const Text('Watch Tower'),
        centerTitle: false,
        backgroundColor: theme.scaffoldBackgroundColor,
        elevation: 0,
      ),
      body: Column(
        children: [
          const SizedBox(height: 16),
          InkWell(
            onTap: () {
              Navigator.push(
                context,
                MaterialPageRoute(builder: (_) => const ProfileSettingsScreen()),
              );
            },
            child: Padding(
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
              child: Row(
                children: [
                  CircleAvatar(
                    radius: 30,
                    backgroundColor: Colors.green.shade200,
                    child: Text(
                      username.isNotEmpty ? username[0].toUpperCase() : '',
                      style: const TextStyle(fontSize: 24, color: Colors.white),
                    ),
                  ),
                  const SizedBox(width: 16),
                  Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Text(
                        'Perfil',
                        style: TextStyle(fontSize: 12, color: Colors.black54),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        username,
                        style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
                      ),
                    ],
                  ),
                  const Spacer(),
                  const Icon(Icons.chevron_right, color: Colors.black38),
                ],
              ),
            ),
          ),
          const Divider(),
          _SettingsTile(
            icon: Icons.dashboard,
            label: 'Painel',
            onTap: () {
              Navigator.push(
                context,
                MaterialPageRoute(builder: (_) => const DashboardScreen()),
              );
            },
          ),
          _SettingsTile(
            icon: Icons.chat,
            label: 'AI Chat',
            onTap: () {
              Navigator.push(
                context,
                MaterialPageRoute(builder: (_) => const AiChatScreen()),
              );
            },
          ),
          if (role == 'SYSADMIN' || role == 'SMBO' || role == 'SDVBO' || role == 'SGVBO')
            _SettingsTile(
              icon: Icons.admin_panel_settings,
              label: 'Painel Administrativo',
              onTap: () {
                Navigator.push(
                  context,
                  MaterialPageRoute(builder: (_) => const AdminPanelScreen()),
                );
              },
            ),
          if (role == 'PRBO')
            _SettingsTile(
              icon: Icons.shield_outlined,
              label: 'Painel de Parceiros',
              onTap: () {
                Navigator.push(
                  context,
                  MaterialPageRoute(builder: (_) => const PartnerPanelScreen()),
                );
              },
            ),

          _SettingsTile(
            icon: Icons.logout,
            label: 'Logout',
            onTap: () {
              context.read<SessionNotifier>().logout();
              Navigator.pushReplacementNamed(context, '/login');
            },
          ),
          const Spacer(),
          Padding(
            padding: const EdgeInsets.all(16.0),
            child: Align(
              alignment: Alignment.centerLeft,
              child: TextButton.icon(
                onPressed: () {
                  Navigator.pushReplacement(
                    context,
                    MaterialPageRoute(builder: (_) => const HomeScreen()),
                  );
                },
                icon: const Icon(Icons.arrow_back, color: _green),
                label: const Text('Back', style: TextStyle(color: _green)),
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _SettingsTile extends StatelessWidget {
  const _SettingsTile({
    required this.icon,
    required this.label,
    required this.onTap,
  });

  final IconData icon;
  final String label;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return ListTile(
      leading: Icon(icon, color: Colors.green),
      title: Text(label),
      onTap: onTap,
    );
  }
}
