import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../utils/session_notifier.dart';
import 'settings_screen.dart';
import 'profile_info_screen.dart';
import 'profile_picture_screen.dart';
import 'change_password_screen.dart';
import 'delete_account_screen.dart';

class ProfileSettingsScreen extends StatelessWidget {
  const ProfileSettingsScreen({super.key});
  static const _green = Color(0xFF00A25B);

  @override
  Widget build(BuildContext context) {
    final theme    = Theme.of(context);
    final session = context.watch<SessionNotifier>().session!;
    final isAdmin = session.role == 'SYSADMIN';
    return Scaffold(
      appBar: AppBar(
        leading: Padding(
          padding: const EdgeInsets.only(left: 16),
          child: Image.asset('assets/images/logo.png', width: 32, height:32),
        ),
        title: const Text(
            'Watch Tower',
        ),
        centerTitle: false,
        backgroundColor: theme.scaffoldBackgroundColor,
        elevation: 0,
      ),
      body: Column(
        children: [
          Container(
            width: double.infinity,
            padding: const EdgeInsets.all(16),
            child: Row(
              children: [
                CircleAvatar(
                  radius: 30,
                  backgroundColor: Colors.green.shade200,
                  child: Text(
                    session.username[0].toUpperCase(),
                    style: const TextStyle(fontSize: 24, color: Colors.white),
                  ),
                ),
                const SizedBox(width: 16),
                Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text('Profile', style: TextStyle(color: Colors.black54)),
                    const SizedBox(height: 4),
                    Text(session.username, style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
                  ],
                ),
              ],
            ),
          ),
          const Divider(height: 1),
          Expanded(
            child: ListView(
              children: [
                ListTile(
                  leading: const Icon(Icons.person, color: _green),
                  title: const Text('Profile Information'),
                  onTap: () => Navigator.push(
                    context,
                    MaterialPageRoute(builder: (_) => const ProfileInfoScreen()),
                  ),
                ),
                ListTile(
                  leading: const Icon(Icons.photo, color: _green),
                  title: const Text('Profile Picture'),
                  onTap: () => Navigator.push(
                    context,
                    MaterialPageRoute(builder: (_) => const ProfilePictureScreen()),
                  ),
                ),
                ListTile(
                  leading: const Icon(Icons.lock, color: _green),
                  title: const Text('Change Password'),
                  onTap: () => Navigator.push(
                    context,
                    MaterialPageRoute(builder: (_) => const ChangePasswordScreen()),
                  ),
                ),
                ListTile(
                  leading: const Icon(Icons.delete_forever, color: Colors.red),
                  title: const Text('Delete Account', style: TextStyle(color: Colors.red)),
                  onTap: () => Navigator.push(
                    context,
                    MaterialPageRoute(builder: (_) => const DeleteAccountScreen()),
                  ),
                ),
              ],
            ),
          ),
          Padding(
            padding: const EdgeInsets.all(16),
            child: Align(
              alignment: Alignment.centerLeft,
              child: TextButton.icon(
                onPressed: () => Navigator.pushReplacement(
                  context,
                  MaterialPageRoute(builder: (_) => const SettingsScreen()),
                ),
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
