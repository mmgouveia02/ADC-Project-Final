import 'package:flutter/material.dart';
import 'settings_screen.dart';

class AiChatScreen extends StatelessWidget {
  const AiChatScreen({super.key});
  static const _green = Color(0xFF00A25B);

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        leading: Padding(
          padding: const EdgeInsets.only(left: 16),
          child: Image.asset('assets/images/logo.png', width: 32, height: 32),
        ),
        title: const Text('Watch Tower'),
        centerTitle: false,
        backgroundColor: Colors.white,
        elevation: 1,
      ),
      body: const Center(
        child: Text(
          'AI Chat Page',
          style: TextStyle(fontSize: 18),
        ),
      ),
      bottomNavigationBar: Padding(
        padding: const EdgeInsets.all(8.0),
        child: Align(
          alignment: Alignment.centerLeft,
          child: TextButton.icon(
            onPressed: () {
              Navigator.pushReplacement(
                context,
                MaterialPageRoute(builder: (_) => const SettingsScreen()),
              );
            },
            icon: const Icon(Icons.arrow_back, color: _green),
            label: const Text('Back', style: TextStyle(color: _green)),
          ),
        ),
      ),
    );
  }
}
