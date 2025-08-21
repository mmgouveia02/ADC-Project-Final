import 'package:flutter/material.dart';
import 'package:mobile/models/profile_info.dart';
import 'package:provider/provider.dart';
import '../../../models/api_response.dart';
import '../../../services/admin_service.dart';
import '../../../utils/session_notifier.dart';

class Admin1Screen extends StatefulWidget {
  const Admin1Screen({super.key});

  @override
  State<Admin1Screen> createState() => _Admin1ScreenState();
}

class _Admin1ScreenState extends State<Admin1Screen> {
  late AdminService _adminService;
  List<ProfileInfo> _allUsers = [];
  List<ProfileInfo> _filteredUsers = [];
  bool _loading = true;
  String? _error;
  final TextEditingController _searchCtrl = TextEditingController();

  @override
  void initState() {
    super.initState();
    final token = context.read<SessionNotifier>().session!.token;
    _adminService = AdminService(token: token);
    _fetchUsers();
    _searchCtrl.addListener(_filterLocal);
  }

  Future<void> _fetchUsers() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    final ApiResponse<List<ProfileInfo>> resp = await _adminService.listUsers();
    if (resp.success && resp.data != null) {
      _allUsers = resp.data!;
      _filteredUsers = List.from(_allUsers);
      setState(() {
        _loading = false;
      });
    } else {
      setState(() {
        _loading = false;
        _error = resp.error ?? 'Erro desconhecido ao carregar utilizadores.';
      });
    }
  }

  void _filterLocal() {
    final query = _searchCtrl.text.toLowerCase();
    setState(() {
      _filteredUsers = _allUsers.where((user) {
        return user.username.toLowerCase().contains(query) ||
            user.email.toLowerCase().contains(query) ||
            user.role.toLowerCase().contains(query);
      }).toList();
    });
  }

  @override
  void dispose() {
    _searchCtrl.removeListener(_filterLocal);
    _searchCtrl.dispose();
    super.dispose();
  }

  void _showActionMenu(BuildContext context, ProfileInfo user) async {
    final selected = await showMenu<String>(
      context: context,
      position: RelativeRect.fromLTRB(200, 200, 0, 0),
      items: [
        const PopupMenuItem(value: 'ativar', child: Text('Ativar Conta')),
        const PopupMenuItem(value: 'desativar', child: Text('Desativar Conta')),
        const PopupMenuItem(value: 'suspender', child: Text('Suspender Conta')),
        const PopupMenuItem(value: 'apagar', child: Text('Apagar Conta')),
      ],
    );

    if (selected != null) {
      // aqui podes chamar métodos do AdminService para cada ação
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Ação "$selected" para ${user.username}')),
      );
    }
  }

  void _verDetalhes(ProfileInfo user) {
    showDialog(
      context: context,
      builder: (_) => AlertDialog(
        title: Text('Detalhes de ${user.username}'),
        content: SingleChildScrollView(
          child: ListBody(
            children: [
              Text('Nome completo: ${user.fullName}'),
              Text('Email: ${user.email}'),
              Text('Telefone 1: ${user.phone}'),
              Text('Telefone 2: ${user.phone2}'),
              Text('Morada: ${user.address}'),
              Text('Código Postal: ${user.postalCode}'),
              Text('Perfil: ${user.profile}'),
              Text('Estado: ${user.state}'),
              Text('NIF: ${user.nif}'),
              Text('CC: ${user.ccNumber}'),
              Text('DNASC: ${user.birthDate}'),
              Text('Partner: ${user.partner}'),
            ],
          ),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: Text('Fechar'),
          ),
        ],
      ),
    );
  }

  Future<void> _changeUserState(ProfileInfo user, String newState) async {
    setState(() {
      _loading = true;
      _error = null;
    });

    ApiResponse<void> response;
    if (newState == 'ATIVADA') {
      response = await _adminService.activateUser(user.username);
    } else if (newState == 'DESATIVADA') {
      response = await _adminService.deactivateUser(user.username);
    } else {
      response = ApiResponse.error('Estado inválido');
    }

    if (response.success) {
      await _fetchUsers(); // Atualiza lista depois da mudança
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Estado do utilizador atualizado.')),
      );
    } else {
      setState(() {
        _error = response.error;
      });
      ScaffoldMessenger.of(
        context,
      ).showSnackBar(SnackBar(content: Text('Erro: ${response.error}')));
    }

    setState(() {
      _loading = false;
    });
  }

  void _showUserDetails(ProfileInfo user) {
    showDialog(
      context: context,
      builder: (_) => AlertDialog(
        title: Text('Perfil de ${user.username}'),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text('Nome completo: ${user.fullName}'),
            Text('Email: ${user.email}'),
            Text('Telefone: ${user.phone}'),
            Text('Endereço: ${user.address}'),
            Text('Código postal: ${user.postalCode}'),
            Text('Role: ${user.role}'),
            Text('Estado: ${user.state}'),
          ],
        ),
        actions: [
          TextButton(
            child: Text('Fechar'),
            onPressed: () => Navigator.of(context).pop(),
          ),
        ],
      ),
    );
  }

  void _suspendUser(ProfileInfo user) async {
    final confirmed = await _confirmDialog(
      title: 'Suspender Conta',
      content:
      'Tens a certeza que queres suspender a conta de ${user.username}?',
    );

    if (!confirmed) return;

    final response = await _adminService.suspendUser(user.username);
    if (response.success) {
      ScaffoldMessenger.of(
        context,
      ).showSnackBar(SnackBar(content: Text('Conta suspensa com sucesso.')));
      _fetchUsers(); // Atualiza a tabela
    } else {
      _showError(response.error ?? 'Erro ao suspender conta');
    }
  }

  void _deleteUser(ProfileInfo user) async {
    final confirmed = await _confirmDialog(
      title: 'Apagar Conta',
      content:
      'Tens a certeza absoluta que queres apagar a conta de ${user.username}? Esta ação é irreversível.',
    );

    if (!confirmed) return;

    final response = await _adminService.deleteUser(user.username);
    if (response.success) {
      ScaffoldMessenger.of(
        context,
      ).showSnackBar(SnackBar(content: Text('Conta apagada com sucesso.')));
      _fetchUsers(); // Atualiza a tabela
    } else {
      _showError(response.error ?? 'Erro ao apagar conta');
    }
  }

  Future<bool> _confirmDialog({
    required String title,
    required String content,
  }) async {
    return await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        title: Text(title),
        content: Text(content),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(context).pop(false),
            child: Text('Cancelar'),
          ),
          ElevatedButton(
            onPressed: () => Navigator.of(context).pop(true),
            child: Text('Confirmar'),
          ),
        ],
      ),
    ) ??
        false;
  }

  void _showError(String message) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(content: Text(message), backgroundColor: Colors.red),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            'Ver Utilizadores',
            style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold),
          ),
          SizedBox(height: 4),
          Text(
            'Consultar todos os utilizadores registados na plataforma.',
            style: TextStyle(color: Colors.grey[700]),
          ),
          SizedBox(height: 16),
          Text(
            'Pesquisar Utilizadores',
            style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600),
          ),
          SizedBox(height: 8),
          Row(
            children: [
              Expanded(
                child: Container(
                  decoration: BoxDecoration(
                    border: Border.all(color: Colors.grey.shade300),
                    borderRadius: BorderRadius.circular(8),
                  ),
                  child: TextField(
                    controller: _searchCtrl,
                    decoration: InputDecoration(
                      hintText: 'Username, email, ou role...',
                      prefixIcon: Icon(Icons.search, color: Colors.grey),
                      border: InputBorder.none,
                      contentPadding: EdgeInsets.symmetric(
                        vertical: 14,
                        horizontal: 12,
                      ),
                    ),
                  ),
                ),
              ),
              SizedBox(width: 8),
              ElevatedButton(
                onPressed: _fetchUsers,
                style: ElevatedButton.styleFrom(
                  backgroundColor: Colors.green[700],
                  padding: EdgeInsets.symmetric(vertical: 14, horizontal: 20),
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(8),
                  ),
                ),
                child: Text('Atualizar'),
              ),
            ],
          ),
          SizedBox(height: 4),
          Text(
            'Pesquise por nome, email ou role para encontrar utilizadores.',
            style: TextStyle(fontSize: 12, color: Colors.grey[600]),
          ),
          SizedBox(height: 16),
          Expanded(
            child: _loading
                ? Center(child: CircularProgressIndicator())
                : _error != null
                ? Center(child: Text('Erro: $_error'))
                : _filteredUsers.isEmpty
                ? Center(child: Text('Nenhum utilizador encontrado.'))
                : Scrollbar(
              thumbVisibility: true,
              child: SingleChildScrollView(
                scrollDirection: Axis.horizontal,
                child: ConstrainedBox(
                  constraints: BoxConstraints(
                    minWidth: MediaQuery.of(context).size.width,
                  ),
                  child: SingleChildScrollView(
                    scrollDirection: Axis.vertical,
                    child: DataTable(
                      headingRowColor: MaterialStateProperty.resolveWith(
                            (_) => Colors.grey.shade200,
                      ),
                      columns: const [
                        DataColumn(label: Text('Username')),
                        DataColumn(label: Text('Nome completo')),
                        DataColumn(label: Text('Email')),
                        DataColumn(label: Text('Perfil')),
                        DataColumn(label: Text('Role')),
                        DataColumn(label: Text('Ativo')),
                        DataColumn(label: Text('Ações')),
                      ],
                      rows: _filteredUsers.map((user) {
                        final isActive =
                            user.state.toUpperCase() == 'ATIVADA';
                        return DataRow(
                          cells: [
                            DataCell(Text(user.username)),
                            DataCell(Text(user.fullName)),
                            DataCell(Text(user.email)),
                            DataCell(Text(user.profile)),
                            DataCell(Text(user.role)),
                            DataCell(
                              Icon(
                                isActive
                                    ? Icons.check_circle
                                    : Icons.cancel,
                                color: isActive
                                    ? Colors.green
                                    : Colors.red,
                              ),
                            ),
                            DataCell(
                              PopupMenuButton<String>(
                                onSelected: (value) {
                                  switch (value) {
                                    case 'view':
                                      _showUserDetails(user);
                                      break;
                                    case 'activate':
                                      _changeUserState(user, 'ATIVADA');
                                      break;
                                    case 'deactivate':
                                      _changeUserState(
                                        user,
                                        'DESATIVADA',
                                      );
                                      break;
                                    case 'suspend':
                                      _suspendUser(user);
                                      break;
                                    case 'delete':
                                      _deleteUser(user);
                                      break;
                                  }
                                },
                                itemBuilder: (context) => [
                                  PopupMenuItem(
                                    value: 'view',
                                    child: Text('Ver perfil completo'),
                                  ),
                                  if (!isActive)
                                    PopupMenuItem(
                                      value: 'activate',
                                      child: Text('Ativar conta'),
                                    ),
                                  if (isActive)
                                    PopupMenuItem(
                                      value: 'deactivate',
                                      child: Text('Desativar conta'),
                                    ),
                                  PopupMenuItem(
                                    value: 'suspend',
                                    child: Text('Suspender conta'),
                                  ),
                                  PopupMenuItem(
                                    value: 'delete',
                                    child: Text('Apagar conta'),
                                  ),
                                ],
                                icon: Icon(Icons.more_vert),
                              ),
                            ),
                          ],
                        );
                      }).toList(),
                    ),
                  ),
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }
}
