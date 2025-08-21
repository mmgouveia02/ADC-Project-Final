import 'dart:convert';
import 'package:dio/dio.dart';
import '../models/session.dart';
import 'api_client.dart';

class AuthException implements Exception {
  final String message;
  AuthException(this.message);
  @override
  String toString() => message;
}

class AuthService {
  final Dio dio;

  AuthService() : dio = ApiClient().dio;

  Future<Session> login(String username, String password) async {
    try {
      final response = await dio.post('/login', data: {
        'uName': username,
        'password': password,
      });

      final data = response.data as Map<String, dynamic>;
      final token = data['token'] as String;
      final role = _decodeRole(token);

      return Session(token: token, username: username, role: role);
    } on DioException catch (e) {
      final statusCode = e.response?.statusCode;
      final body = e.response?.data.toString().toLowerCase() ?? '';

      if (statusCode == 404 || body.contains('not found')) {
        throw AuthException('Username ou palavra-passe incorretos. Verifique as credenciais.');
      }

      if (statusCode == 403 || body.contains('unauthorized')) {
        throw AuthException('Username ou palavra-passe incorretos. Verifique as credenciais.');
      }

      throw AuthException('Erro (${statusCode ?? 'desconhecido'}). Verifique as credenciais.');
    } catch (e) {
      throw AuthException('Erro inesperado ao autenticar. Tente novamente.');
    }
  }

  Future<void> logout(String token) async {
    try {
      await dio.post('/logout', options: Options(
        headers: {
          'Authorization': 'Bearer $token',
          'Content-Type': 'application/json',
        },
      ));
    } catch (e) {
      print('Erro ao fazer logout (ignorado): $e');
    }
  }

  String _decodeRole(String jwt) {
    final part = jwt.split('.')[1];
    final normalized = base64Url.normalize(part);
    final decoded = utf8.decode(base64Url.decode(normalized));
    final payload = jsonDecode(decoded) as Map<String, dynamic>;
    return payload['role'] as String? ?? '';
  }
}
