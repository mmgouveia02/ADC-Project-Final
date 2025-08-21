import 'package:dio/dio.dart';
import '../models/profile_info.dart';
import 'api_client.dart';

class UserService {
  final ApiClient client;
  final String token;

  UserService({required this.token}) : client = ApiClient(token: token);

  Future<List<ProfileInfo>> listUsers() async {
    try {
      final response = await client.dio.get('/listAccs');
      final data = response.data as List;
      return data.map((json) => ProfileInfo.fromJson(json)).toList();
    } catch (e) {
      print('Erro ao listar utilizadores: $e');
      return [];
    }
  }

  Future<List<ProfileInfo>> listActiveUsers() async {
    try {
      final response = await client.dio.get('/listAccs/active');
      final data = response.data as List;
      return data.map((json) => ProfileInfo.fromJson(json)).toList();
    } catch (e) {
      print('Erro ao listar utilizadores ativos: $e');
      return [];
    }
  }

  Future<bool> updateAccount(Map<String, String> attributes) async {
    try {
      final response = await client.dio.put(
        '/updateAccount',
        data: {'attributes': attributes},
        options: Options(
          responseType: ResponseType.plain, // 👈 IMPORTANTE!
        ),
      );

      return response.statusCode == 200;
    } on DioException catch (e) {
      final body = e.response?.data;
      print('Erro ao atualizar conta (${e.response?.statusCode}): $body');
      return false;
    }
  }

  Future<bool> changeRole(String username, String role) async {
    try {
      final response = await client.dio.put('/changeRole', data: {
        'targetUsername': username,
        'role': role,
      });
      return response.statusCode == 200;
    } on DioException catch (e) {
      print('Erro ao mudar o papel do utilizador: ${e.response?.data}');
      return false;
    }
  }

  Future<bool> changeUserState(String username, String stateEndpoint) async {
    try {
      final response = await client.dio.put(
          '/changeState/$stateEndpoint', data: {
        'targetUsername': username,
      });
      return response.statusCode == 200;
    } on DioException catch (e) {
      print('Erro ao mudar o estado do utilizador: ${e.response?.data}');
      return false;
    }
  }

  Future<bool> removeUser(String username) async {
    try {
      final response = await client.dio.delete('/removeUser', data: {
        'targetUsername': username,
      });
      return response.statusCode == 200;
    } on DioException catch (e) {
      print('Erro ao remover utilizador: ${e.response?.data}');
      return false;
    }
  }

  Future<bool> requestAccountRemoval({required String username}) async {
    try {
      final response = await client.dio.put(
        '/changeState/requestRemoval',
        data: {
          'targetUsername': username,
        },
        options: Options(
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer $token',
          },
          responseType: ResponseType.plain,
        ),
      );

      return response.statusCode == 200;
    } on DioException catch (e) {
      final status = e.response?.statusCode;
      final data = e.response?.data?.toString() ?? '';

      print('Erro ao pedir remoção da conta ($status): $data');
      return false;
    } catch (e) {
      print('Erro inesperado ao pedir remoção da conta: $e');
      return false;
    }
  }

  Future<ProfileInfo> getUserInfo() async {
    try {
      final response = await client.dio.get('/userInfo');
      return ProfileInfo.fromJson(response.data);
    } on DioException catch (e) {
      final status = e.response?.statusCode ?? 'desconhecido';
      final body = e.response?.data ?? '';
      throw Exception('getUserInfo failed ($status): $body');
    }
  }

  Future<bool> changePassword({
    required String oldPwd,
    required String newPwd,
    required String confirmPwd,
  }) async {
    try {
      final response = await client.dio.put(
        '/changePassword',
        data: {
          'oldPWD': oldPwd,
          'newPWD': newPwd,
          'confirmationPWD': confirmPwd,
        },
        options: Options(
          responseType: ResponseType.plain, // <- evitar parsing como JSON
        ),
      );

      if (response.statusCode == 200) {
        return true;
      }

      print('Resposta inesperada: ${response.data}');
      return false;
    } on DioException catch (e) {
      final data = e.response?.data?.toString();
      final status = e.response?.statusCode ?? 0;

      if (status == 403 && data?.contains('incorrect') == true) {
        throw Exception('Palavra-passe atual incorreta.');
      }

      print('Erro ao alterar palavra-passe: $data');
      throw Exception('Erro ao alterar palavra-passe.');
    } catch (e) {
      print('Erro inesperado: $e');
      throw Exception('Erro desconhecido ao alterar palavra-passe.');
    }
  }



}