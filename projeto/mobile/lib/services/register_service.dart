import 'package:dio/dio.dart';
import 'api_client.dart';

enum UserType { ru, adlu, po }

class RegisterService {
  final ApiClient client;

  RegisterService() : client = ApiClient(); // sem token (ainda não há login)

  Future<String?> register({
    required UserType type,
    required String username,
    required String email,
    required String password,
    required String confirmPassword,
    String? fullName,
    String? phone,
    String? partner,
  }) async {
    if (password != confirmPassword) {
      return 'As palavras-passe não coincidem.';
    }

    final endpoint = _endpoint(type);

    final body = {
      'uName': username,
      'email': email,
      'PWD': password,
    };

    if (type == UserType.po) {
      body.addAll({
        'fullName': fullName ?? '',
        'phone': phone ?? '',
        'partner': partner ?? '',
      });
    }

    try {
      final response = await client.dio.post('/register/$endpoint', data: body);

      if (response.statusCode == 200) {
        return null; // sucesso
      } else {
        return 'Erro ${response.statusCode}. Tente novamente.';
      }
    } on DioException catch (e) {
      if (e.response?.statusCode == 409) {
        return 'Username ou email já existe.';
      } else if (e.response?.statusCode == 404) {
        return 'Endpoint não encontrado.';
      } else {
        return 'Erro ao registar: ${e.response?.statusCode ?? 'desconhecido'}';
      }
    }
  }

  String _endpoint(UserType t) {
    return switch (t) {
      UserType.ru => 'RU',
      UserType.adlu => 'ADLU',
      UserType.po => 'PO',
    };
  }
}
