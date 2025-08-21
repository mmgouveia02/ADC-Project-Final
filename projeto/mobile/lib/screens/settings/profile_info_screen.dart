import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../models/profile_info.dart';
import '../../services/user_service.dart';
import '../../utils/session_notifier.dart';

class ProfileInfoScreen extends StatefulWidget {
  const ProfileInfoScreen({super.key});

  @override
  State<ProfileInfoScreen> createState() => _ProfileInfoScreenState();
}

class _ProfileInfoScreenState extends State<ProfileInfoScreen> {
  ProfileInfo? _info;
  bool _loading = true, _saving = false;
  late TextEditingController _fullCtrl, _phoneCtrl, _addrCtrl, _postalCtrl;

  @override
  void initState() {
    super.initState();
    _loadProfile();
  }

  Future<void> _loadProfile() async {
    final token = context.read<SessionNotifier>().session!.token;
    try {
      final info = await UserService(token: token).getUserInfo();

      String clean(String? s) => (s == null || s == 'NOT DEFINED') ? '' : s;

      _fullCtrl = TextEditingController(text: clean(info.fullName));
      _phoneCtrl = TextEditingController(text: clean(info.phone));
      _addrCtrl = TextEditingController(text: clean(info.address));
      _postalCtrl = TextEditingController(text: clean(info.postalCode));
      setState(() {
        _info = info;
        _loading = false;
      });
    } catch (e) {
      setState(() => _loading = false);
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Não foi possível carregar o perfil.')),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    final session = context.watch<SessionNotifier>().session!;
    final username = session.username;
    const _green = Color(0xFF00A25B);

    if (_loading) {
      return const Scaffold(
        body: Center(child: CircularProgressIndicator()),
      );
    }

    final info = _info!;
    return Scaffold(
      appBar: AppBar(
        title: const Text('Informações do Perfil'),
        backgroundColor: _green,
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            _readOnly2('Nome de Utilizador', username,
                helper: 'Nome de utilizador não pode ser alterado'),
            const SizedBox(height: 12),
            _readOnly2('Email', info.email,
                helper: 'Email não pode ser alterado'),
            const SizedBox(height: 12),
            _editable('Nome Completo', controller: _fullCtrl,
                hint: 'Introduza o seu nome completo'),
            const SizedBox(height: 12),
            _editable('Número de Telefone', controller: _phoneCtrl,
                hint: 'Introduza o seu número de telefone'),
            const SizedBox(height: 12),
            _editable('Morada', controller: _addrCtrl,
                maxLines: 2,
                hint: 'Introduza o seu endereço em Portugal'),
            const SizedBox(height: 12),
            _editable('Código Postal', controller: _postalCtrl,
                hint: 'Introduza o seu código postal (ex. 1200-001)'),
            const SizedBox(height: 12),
            _readOnly('Função', info.role),
            const SizedBox(height: 12),
            _readOnly('Estado da Conta', info.state),
            const SizedBox(height: 24),
            SizedBox(
              width: double.infinity,
              child: _saving
                  ? const Center(child: CircularProgressIndicator())
                  : ElevatedButton.icon(
                onPressed: _onSave,
                icon: const Icon(Icons.save),
                label: const Text('Atualizar Perfil'),
                style: ElevatedButton.styleFrom(backgroundColor: _green),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _readOnly(String label, String value) {
    return TextField(
      controller: TextEditingController(text: value),
      decoration: InputDecoration(
        labelText: label,
        border: const OutlineInputBorder(),
        fillColor: const Color(0xFFF5F5F5),
        filled: true,
      ),
      enabled: false,
    );
  }

  Widget _readOnly2(String label, String value, {String? helper}) {
    return TextFormField(
      initialValue: value,
      decoration: InputDecoration(
        labelText: label,
        helperText: helper,
        border: const OutlineInputBorder(),
        fillColor: const Color(0xFFF5F5F5),
        filled: true,
      ),
      enabled: false,
    );
  }

  Widget _editable(String label,
      {required TextEditingController controller,
        String? hint,
        int maxLines = 1}) {
    return TextField(
      controller: controller,
      maxLines: maxLines,
      decoration: InputDecoration(
        labelText: label,
        hintText: hint,
        border: const OutlineInputBorder(),
      ),
    );
  }

  Future<void> _onSave() async {
    setState(() => _saving = true);
    final token = context.read<SessionNotifier>().session!.token;

    final attrs = <String, String>{};
    final full = _fullCtrl.text.trim();
    final phone = _phoneCtrl.text.trim();
    final addr = _addrCtrl.text.trim();
    final postal = _postalCtrl.text.trim();

    if (full.isNotEmpty) attrs['fullName'] = full;
    if (phone.isNotEmpty) attrs['PHONE1'] = phone;
    if (addr.isNotEmpty) attrs['END'] = addr;
    if (postal.isNotEmpty) attrs['ENDCP'] = postal;

    try {
      final success = await UserService(token: token).updateAccount(attrs);
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text(
            success ? 'Perfil atualizado com sucesso!' : 'Falha ao atualizar perfil.',
          ),
          backgroundColor: success ? Colors.green : Colors.red,
        ),
      );
    } catch (e) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text('Erro: ${e.toString()}'),
          backgroundColor: Colors.red,
        ),
      );
    } finally {
      setState(() => _saving = false);
    }
  }


}
