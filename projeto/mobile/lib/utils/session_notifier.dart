import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../models/session.dart';
import '../services/auth_service.dart';

class SessionNotifier extends ChangeNotifier {
  Session? _session;
  Session? get session => _session;
  bool get isLoggedIn => _session != null;

  static const _key = 'session';

  /// Carrega a sessão do SharedPreferences (chamar no início do app)
  Future<void> loadFromPrefs() async {
    final prefs = await SharedPreferences.getInstance();
    final raw = prefs.getString(_key);
    if (raw != null) {
      try {
        _session = Session.fromJson(jsonDecode(raw));
        notifyListeners();
      } catch (_) {
        await prefs.remove(_key); // sessão inválida
      }
    }
  }

  /// Tenta login; retorna null se OK, ou mensagem de erro se falhar
  Future<String?> login(String username, String password) async {
    try {
      final sess = await AuthService().login(username, password);
      _session = sess;

      final prefs = await SharedPreferences.getInstance();
      await prefs.setString(_key, jsonEncode(sess.toJson()));

      notifyListeners();
      return null;
    } on AuthException catch (e) {
      return e.message;
    } catch (e) {
      return 'Erro inesperado. Tente novamente.';
    }
  }

  /// Faz logout local e tenta também terminar sessão no backend
  Future<void> logout() async {
    if (_session != null) {
      try {
        await AuthService().logout(_session!.token);
      } catch (_) {
        // ignora falhas no logout remoto
      }
    }

    _session = null;
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove(_key);
    notifyListeners();
  }
}
