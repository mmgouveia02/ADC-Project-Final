import 'package:flutter/material.dart';
import '../services/register_service.dart';

class RegisterScreen extends StatefulWidget {
  const RegisterScreen({super.key});

  @override
  State<RegisterScreen> createState() => _RegisterScreenState();
}

class _RegisterScreenState extends State<RegisterScreen> {
  final _formKey = GlobalKey<FormState>();
  final _userCtrl = TextEditingController();
  final _emailCtrl = TextEditingController();
  final _passCtrl = TextEditingController();
  final _confirmCtrl = TextEditingController();
  final _fullCtrl = TextEditingController();
  final _partnerCtrl = TextEditingController();
  final _phoneCtrl = TextEditingController();

  bool _hidePass1 = true;
  bool _hidePass2 = true;
  bool _loading = false;
  String _type = 'RU';
  String? _error;

  bool get _meetsRules {
    final s = _passCtrl.text;
    return s.length >= 8 &&
        s.length <= 32 &&
        RegExp(r'[A-Z]').hasMatch(s) &&
        RegExp(r'[a-z]').hasMatch(s) &&
        RegExp(r'\d').hasMatch(s) &&
        RegExp(r'[!@#\$%^&*(),.?":{}|<>]').hasMatch(s);
  }

  bool get _fieldsFilled {
    return _userCtrl.text.isNotEmpty &&
        _emailCtrl.text.isNotEmpty &&
        _passCtrl.text.isNotEmpty &&
        _confirmCtrl.text.isNotEmpty &&
        (_type != 'PO' ||
            (_fullCtrl.text.isNotEmpty &&
                _partnerCtrl.text.isNotEmpty &&
                _phoneCtrl.text.isNotEmpty));
  }

  Widget _ruleRow(bool ok, String text) {
    return Row(children: [
      Icon(ok ? Icons.check_circle : Icons.cancel,
          size: 16, color: ok ? Colors.green : Colors.red),
      const SizedBox(width: 6),
      Text(text, style: const TextStyle(fontSize: 12)),
    ]);
  }

  Future<void> _submit() async {
    setState(() {
      _error = null;
    });

    if (_passCtrl.text != _confirmCtrl.text) {
      setState(() => _error = 'As palavras‑passe não coincidem.');
      return;
    }

    if (!_meetsRules) {
      setState(() => _error = 'A palavra-passe não cumpre os requisitos.');
      return;
    }

    setState(() => _loading = true);

    final err = await RegisterService().register(
      type: _type == 'RU'
          ? UserType.ru
          : _type == 'ADLU'
          ? UserType.adlu
          : UserType.po,
      username: _userCtrl.text.trim(),
      email: _emailCtrl.text.trim(),
      password: _passCtrl.text,
      confirmPassword: _confirmCtrl.text,
      fullName: _fullCtrl.text.trim(),
      phone: _phoneCtrl.text.trim(),
      partner: _partnerCtrl.text.trim(),
    );

    setState(() => _loading = false);

    if (err != null) {
      setState(() => _error = err);
    } else {
      Navigator.pushReplacementNamed(
        context,
        '/login',
        arguments: 'Registration successful! Please login.',
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFFF9FEFB),
      body: SafeArea(
        child: Stack(
          children: [
            Center(
              child: SingleChildScrollView(
                padding: const EdgeInsets.symmetric(horizontal: 32),
                child: Form(
                  key: _formKey,
                  child: Column(
                    children: [
                      Image.asset('assets/images/logo.png', width: 100),
                      const SizedBox(height: 16),
                      const Text('Create Account',
                          style: TextStyle(
                              fontSize: 22,
                              fontWeight: FontWeight.bold,
                              color: Colors.green)),
                      const SizedBox(height: 4),
                      const Text('Join the forest protection community',
                          style: TextStyle(color: Colors.black54)),
                      const SizedBox(height: 26),
                      DropdownButtonFormField<String>(
                        value: _type,
                        items: const [
                          DropdownMenuItem(value: 'RU', child: Text('Regular User (RU)')),
                          DropdownMenuItem(value: 'ADLU', child: Text('Adherent Landowner (ADLU)')),
                          DropdownMenuItem(value: 'PO', child: Text('Partner Operator (PO)')),
                        ],
                        decoration: const InputDecoration(
                          labelText: 'Account Type',
                          border: OutlineInputBorder(),
                        ),
                        onChanged: (v) => setState(() => _type = v!),
                      ),
                      const SizedBox(height: 16),
                      TextFormField(
                        controller: _userCtrl,
                        decoration: const InputDecoration(
                          labelText: 'Username',
                          prefixIcon: Icon(Icons.person),
                          border: OutlineInputBorder(),
                        ),
                      ),
                      const SizedBox(height: 16),
                      TextFormField(
                        controller: _emailCtrl,
                        decoration: const InputDecoration(
                          labelText: 'Email',
                          prefixIcon: Icon(Icons.email),
                          border: OutlineInputBorder(),
                        ),
                        validator: (v) => v!.isEmpty ? 'Obrigatório' : null,
                      ),
                      const SizedBox(height: 16),
                      TextFormField(
                        controller: _passCtrl,
                        obscureText: _hidePass1,
                        decoration: InputDecoration(
                          labelText: 'Password',
                          prefixIcon: const Icon(Icons.lock),
                          border: const OutlineInputBorder(),
                          suffixIcon: IconButton(
                            icon: Icon(_hidePass1 ? Icons.visibility_off : Icons.visibility),
                            onPressed: () => setState(() => _hidePass1 = !_hidePass1),
                          ),
                        ),
                      ),
                      const SizedBox(height: 8),
                      Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          _ruleRow(_passCtrl.text.length >= 8 && _passCtrl.text.length <= 32, '8–32 caracteres'),
                          _ruleRow(RegExp(r'[A-Z]').hasMatch(_passCtrl.text), 'Letra maiúscula (A–Z)'),
                          _ruleRow(RegExp(r'[a-z]').hasMatch(_passCtrl.text), 'Letra minúscula (a–z)'),
                          _ruleRow(RegExp(r'\d').hasMatch(_passCtrl.text), 'Dígito (0–9)'),
                          _ruleRow(RegExp(r'[!@#\$%^&*(),.?":{}|<>]').hasMatch(_passCtrl.text), 'Carácter especial'),
                        ],
                      ),
                      const SizedBox(height: 16),
                      TextFormField(
                        controller: _confirmCtrl,
                        obscureText: _hidePass2,
                        decoration: InputDecoration(
                          labelText: 'Confirm Password',
                          prefixIcon: const Icon(Icons.lock),
                          border: const OutlineInputBorder(),
                          suffixIcon: IconButton(
                            icon: Icon(_hidePass2 ? Icons.visibility_off : Icons.visibility),
                            onPressed: () => setState(() => _hidePass2 = !_hidePass2),
                          ),
                        ),
                      ),
                      const SizedBox(height: 16),
                      if (_type == 'PO') ...[
                        TextFormField(
                          controller: _fullCtrl,
                          decoration: const InputDecoration(
                            labelText: 'Full Name',
                            prefixIcon: Icon(Icons.badge),
                            border: OutlineInputBorder(),
                          ),
                        ),
                        const SizedBox(height: 16),
                        TextFormField(
                          controller: _partnerCtrl,
                          decoration: const InputDecoration(
                            labelText: 'Partner Organization',
                            prefixIcon: Icon(Icons.apartment),
                            border: OutlineInputBorder(),
                          ),
                        ),
                        const SizedBox(height: 16),
                        TextFormField(
                          controller: _phoneCtrl,
                          decoration: const InputDecoration(
                            labelText: 'Phone Number',
                            prefixIcon: Icon(Icons.phone),
                            border: OutlineInputBorder(),
                          ),
                        ),
                        const SizedBox(height: 16),
                      ],
                      if (_error != null)
                        Padding(
                          padding: const EdgeInsets.symmetric(vertical: 8),
                          child: Text(_error!, style: const TextStyle(color: Colors.red)),
                        ),
                      const SizedBox(height: 10),
                      SizedBox(
                        width: double.infinity,
                        child: ElevatedButton.icon(
                          onPressed: _fieldsFilled && !_loading ? _submit : null,
                          icon: const Icon(Icons.person_add),
                          label: _loading
                              ? const CircularProgressIndicator(color: Colors.white)
                              : Text('Create $_type Account'),
                          style: ElevatedButton.styleFrom(
                            backgroundColor: Colors.green,
                            padding: const EdgeInsets.symmetric(vertical: 16),
                            shape: RoundedRectangleBorder(
                              borderRadius: BorderRadius.circular(25),
                            ),
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            ),
            Positioned(
              left: 16,
              bottom: 16,
              child: TextButton(
                onPressed: () => Navigator.pop(context),
                child: const Text('< Back', style: TextStyle(color: Colors.green)),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
