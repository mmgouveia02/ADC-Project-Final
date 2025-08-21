import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../../models/api_response.dart';
import '../../../models/profile_info.dart';
import '../../../services/admin_service.dart';
import '../../../utils/session_notifier.dart';

class Admin2Screen extends StatefulWidget {
  const Admin2Screen({super.key});

  @override
  State<Admin2Screen> createState() => _Admin2ScreenState();
}

class _Admin2ScreenState extends State<Admin2Screen> {
  late AdminService _adminService;
  List<ProfileInfo> _allUsers = [];
  bool _loading = true;
  String? _error;

  @override
  void initState() {
    super.initState();
    final token = context.read<SessionNotifier>().session!.token;
    _adminService = AdminService(token: token);
    _fetchUsers();
  }

  Future<void> _fetchUsers() async {
    setState(() {
      _loading = true;
      _error = null;
    });

    final ApiResponse<List<ProfileInfo>> resp = await _adminService.listUsers();
    if (resp.success && resp.data != null) {
      setState(() {
        _allUsers = resp.data!;
        _loading = false;
      });
    } else {
      setState(() {
        _loading = false;
        _error = resp.error ?? 'Erro ao carregar utilizadores.';
      });
    }
  }

  Widget _buildStatCard(String title, int count, Color color) {
    return Expanded(
      child: Card(
        elevation: 2,
        color: color.withOpacity(0.1),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
        child: Padding(
          padding: const EdgeInsets.symmetric(vertical: 20, horizontal: 12),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Text(
                '$count',
                style: TextStyle(
                  fontSize: 28,
                  fontWeight: FontWeight.bold,
                  color: color,
                ),
              ),
              const SizedBox(height: 6),
              Text(title, style: TextStyle(fontSize: 14, color: color)),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildStatsPanel() {
    final totalUsers = _allUsers.length;
    final activeUsers = _allUsers
        .where((u) => u.state.toUpperCase() == 'ATIVADA')
        .length;
    final suspendedUsers = _allUsers
        .where((u) => u.state.toUpperCase() == 'SUSPENSO')
        .length;
    final adminUsers = _allUsers
        .where((u) => u.role.toUpperCase() == 'SYSADMIN')
        .length;

    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 24.0),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            'Estatísticas de Utilizadores',
            style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold),
          ),
          const SizedBox(height: 12),
          Row(
            children: [
              _buildStatCard('Total', totalUsers, Colors.blue),
              const SizedBox(width: 12),
              _buildStatCard('Ativos', activeUsers, Colors.green),
            ],
          ),
          const SizedBox(height: 12),
          Row(
            children: [
              _buildStatCard('Suspensos', suspendedUsers, Colors.orange),
              const SizedBox(width: 12),
              _buildStatCard('Admins', adminUsers, Colors.purple),
            ],
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('Painel de Estatísticas')),
      body: Padding(
        padding: const EdgeInsets.all(16.0),
        child: _loading
            ? Center(child: CircularProgressIndicator())
            : _error != null
            ? Center(child: Text('Erro: $_error'))
            : _buildStatsPanel(),
      ),
    );
  }
}
