import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../utils/session_notifier.dart';
import '../../services/user_service.dart';

class ChangePasswordScreen extends StatefulWidget {
  const ChangePasswordScreen({super.key});

  @override
  State<ChangePasswordScreen> createState() => _ChangePasswordScreenState();
}

class _ChangePasswordScreenState extends State<ChangePasswordScreen> {
  final _oldCtrl     = TextEditingController();
  final _newCtrl     = TextEditingController();
  final _confirmCtrl = TextEditingController();

  bool _obscureOld     = true;
  bool _obscureNew     = true;
  bool _obscureConfirm = true;

  String? _feedback;
  bool _isError = false;
  bool _loading = false;

  @override
  void initState() {
    super.initState();
    _oldCtrl.addListener(_update);
    _newCtrl.addListener(_update);
    _confirmCtrl.addListener(_update);
  }

  @override
  void dispose() {
    _oldCtrl.dispose();
    _newCtrl.dispose();
    _confirmCtrl.dispose();
    super.dispose();
  }

  void _update() => setState(() {});

  bool get _allFilled =>
      _oldCtrl.text.isNotEmpty &&
          _newCtrl.text.isNotEmpty &&
          _confirmCtrl.text.isNotEmpty;

  bool get _meetsRules {
    final s = _newCtrl.text;
    return s.length >= 8 &&
        s.length <= 32 &&
        RegExp(r'[A-Z]').hasMatch(s) &&
        RegExp(r'[a-z]').hasMatch(s) &&
        RegExp(r'\d').hasMatch(s) &&
        RegExp(r'[!@#\$%^&*(),.?":{}|<>]').hasMatch(s);
  }

  bool get _canSubmit =>
      _allFilled &&
          _meetsRules &&
          _newCtrl.text == _confirmCtrl.text &&
          !_loading;

  Future<void> _onSubmit() async {
    setState(() {
      _feedback = null;
    });

    if (!_meetsRules) {
      setState(() {
        _isError = true;
        _feedback = 'A nova palavra-passe não cumpre os requisitos.';
      });
      return;
    }

    if (_newCtrl.text != _confirmCtrl.text) {
      setState(() {
        _isError = true;
        _feedback = 'As palavras-passe novas não coincidem.';
      });
      return;
    }

    setState(() => _loading = true);
    final token = context.read<SessionNotifier>().session!.token;

    try {
      final success = await UserService(token: token).changePassword(
        oldPwd: _oldCtrl.text,
        newPwd: _newCtrl.text,
        confirmPwd: _confirmCtrl.text,
      );
      if (success) {
        setState(() {
          _isError = false;
          _feedback = 'Palavra-passe alterada com sucesso!';
          _oldCtrl.clear();
          _newCtrl.clear();
          _confirmCtrl.clear();
          _loading = false;
        });
      } else {
        setState(() {
          _isError = true;
          _feedback = 'Erro ao alterar palavra-passe.';
          _loading = false;
        });
      }
    } catch (e) {
      setState(() {
        _isError = true;
        _feedback = e.toString().replaceFirst('Exception: ', '');
        _loading = false;
      });
    }
  }

  Widget _field({
    required String label,
    required TextEditingController ctrl,
    required bool obscure,
    required VoidCallback toggle,
  }) {
    return TextField(
      controller: ctrl,
      obscureText: obscure,
      decoration: InputDecoration(
        labelText: label,
        border: const OutlineInputBorder(),
        suffixIcon: IconButton(
          icon: Icon(obscure ? Icons.visibility_off : Icons.visibility),
          onPressed: toggle,
        ),
      ),
    );
  }

  Widget _ruleRow(bool ok, String text) {
    return Row(children: [
      Icon(ok ? Icons.check_circle : Icons.cancel,
          size: 16, color: ok ? Colors.green : Colors.red),
      const SizedBox(width: 6),
      Text(text, style: const TextStyle(fontSize: 12)),
    ]);
  }

  @override
  Widget build(BuildContext context) {
    const green = Color(0xFF00A25B);

    return Scaffold(
      appBar: AppBar(
        title: const Text('Alterar Palavra-passe'),
        backgroundColor: green,
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: Column(children: [
          _field(
            label: 'Palavra-passe Atual',
            ctrl: _oldCtrl,
            obscure: _obscureOld,
            toggle: () => setState(() => _obscureOld = !_obscureOld),
          ),
          const SizedBox(height: 16),
          _field(
            label: 'Nova Palavra-passe',
            ctrl: _newCtrl,
            obscure: _obscureNew,
            toggle: () => setState(() => _obscureNew = !_obscureNew),
          ),
          const SizedBox(height: 8),
          Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              _ruleRow(_newCtrl.text.length >= 8 && _newCtrl.text.length <= 32, '8–32 caracteres'),
              _ruleRow(RegExp(r'[A-Z]').hasMatch(_newCtrl.text), 'Letra maiúscula (A–Z)'),
              _ruleRow(RegExp(r'[a-z]').hasMatch(_newCtrl.text), 'Letra minúscula (a–z)'),
              _ruleRow(RegExp(r'\d').hasMatch(_newCtrl.text), 'Dígito (0–9)'),
              _ruleRow(RegExp(r'[!@#\$%^&*(),.?":{}|<>]').hasMatch(_newCtrl.text), 'Carácter especial'),
            ],
          ),
          const SizedBox(height: 16),
          _field(
            label: 'Confirmar Nova Palavra-passe',
            ctrl: _confirmCtrl,
            obscure: _obscureConfirm,
            toggle: () => setState(() => _obscureConfirm = !_obscureConfirm),
          ),
          const SizedBox(height: 24),
          if (_feedback != null)
            Padding(
              padding: const EdgeInsets.symmetric(vertical: 8),
              child: Text(
                _feedback!,
                textAlign: TextAlign.center,
                style: TextStyle(
                  color: _isError ? Colors.red : Colors.green,
                  fontWeight: FontWeight.bold,
                ),
              ),
            ),
          const SizedBox(height: 8),
          ElevatedButton(
            onPressed: _canSubmit ? _onSubmit : null,
            style: ElevatedButton.styleFrom(
              backgroundColor: green,
              minimumSize: const Size.fromHeight(48),
            ),
            child: _loading
                ? const CircularProgressIndicator(color: Colors.white)
                : const Text('Alterar Palavra-passe'),
          ),
        ]),
      ),
    );
  }
}
