import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../../utils/session_notifier.dart';
import 'admin_1_screen.dart';
import 'admin_2_screen.dart';

class AdminPanelScreen extends StatelessWidget {
  const AdminPanelScreen({super.key});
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
            padding: EdgeInsets.all(24.0),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                Icon(Icons.lock, color: Colors.red, size: 48),
                SizedBox(height: 16),
                Text(
                  'Access Denied',
                  style: TextStyle(
                    fontSize: 20,
                    fontWeight: FontWeight.bold,
                    color: Colors.red,
                  ),
                ),
                SizedBox(height: 8),
                Text(
                  'You don\'t have permission to access the worksheet dashboard.',
                  textAlign: TextAlign.center,
                ),
                SizedBox(height: 8),
                Text(
                  'This page is only accessible to users with SMBO, SDVBO, SGVBO, or SYSADMIN roles.',
                  textAlign: TextAlign.center,
                  style: TextStyle(fontSize: 12),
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
          title: Text('Painel de Administrador'),
          backgroundColor: Colors.green[700],
          bottom: TabBar(
            tabs: [
              Tab(text: 'User Management'),
              Tab(text: 'Statistics'),
              Tab(text: 'Partner Management'),
            ],
          ),
        ),
        body: TabBarView(
          children: [Admin1Screen(), Admin2Screen(), Admin1Screen()],
        ),
      ),
    );
  }
}
