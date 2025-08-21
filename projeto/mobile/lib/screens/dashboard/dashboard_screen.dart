import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../utils/session_notifier.dart';
import 'db_1_screen.dart';
import 'db_2_screen.dart';
import 'db_3_screen.dart';
import 'db_4_screen.dart';
import '../home/home_screen.dart';

class DashboardScreen extends StatelessWidget {
  const DashboardScreen({super.key});
  static const allowedRoles = ['SMBO', 'SDVBO', 'SGVBO', 'SYSADMIN'];

  @override
  Widget build(BuildContext context) {
    final session = context.watch<SessionNotifier>().session;
    final role = session?.role;
    final isAllowed = role != null && allowedRoles.contains(role);

    if (!isAllowed) {
      return Scaffold(
        body: Center(
          child: Padding(
            padding: const EdgeInsets.all(24.0),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                const Icon(Icons.lock, color: Colors.red, size: 48),
                const SizedBox(height: 16),
                const Text(
                  'Access Denied',
                  style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold, color: Colors.red),
                ),
                const SizedBox(height: 8),
                const Text(
                  'You don\'t have permission to access the worksheet dashboard.',
                  textAlign: TextAlign.center,
                ),
                const SizedBox(height: 8),
                const Text(
                  'This page is only accessible to users with SMBO, SDVBO, SGVBO, or SYSADMIN roles.',
                  textAlign: TextAlign.center,
                  style: TextStyle(fontSize: 12),
                ),
                const SizedBox(height: 24),
                TextButton.icon(
                  onPressed: () {
                    Navigator.pushReplacement(
                      context,
                      MaterialPageRoute(builder: (_) => const HomeScreen()),
                    );
                  },
                  icon: const Icon(Icons.arrow_back, color: Color(0xFF2E7D32)),
                  label: const Text('Back', style: TextStyle(color: Color(0xFF2E7D32))),
                ),
              ],
            ),
          ),
        ),
      );
    }

    return DefaultTabController(
      length: 4,
      child: Scaffold(
        appBar: AppBar(
          title: const Text('Gestão de Fichas de Trabalho'),
          backgroundColor: Colors.green[700],
          bottom: const TabBar(
            tabs: [
              Tab(text: 'Ver Fichas'),
              Tab(text: 'Vista do Mapa'),
              Tab(text: 'Execução'),
              Tab(text: 'Importar Ficha'),
            ],
          ),
        ),
        body: const TabBarView(
          children: [
            Db1Screen(),
            Db2Screen(),
            Db3Screen(),
            Db4Screen(),
          ],
        ),
      ),
    );
  }
}
