import 'package:dio/dio.dart';
import 'package:mobile/models/profile_info.dart';
import 'dart:convert';
import '../models/api_response.dart';
import '../models/profile_info.dart';
import 'api_client.dart';

class AdminService {
  final ApiClient client;

  AdminService({required String token}) : client = ApiClient(token: token);

  Future<ApiResponse<List<ProfileInfo>>> listUsers() async {
    try {
      final response = await client.dio.get(
        '/listAccs',
        options: Options(validateStatus: (_) => true),
      );

      if (response.statusCode == 200) {
        final List<ProfileInfo> users = (response.data as List)
            .map((item) => ProfileInfo.fromJson(item))
            .toList();
        return ApiResponse.success(users);
      } else if (response.statusCode == 500) {
        return ApiResponse.success(<ProfileInfo>[]);
      } else {
        return ApiResponse.error(
          'Erro ${response.statusCode}: ${response.data}',
        );
      }
    } on DioException catch (e) {
      return ApiResponse.error(e.message ?? 'Erro de rede');
    } catch (e) {
      return ApiResponse.error(e.toString());
    }
  }

  Future<ApiResponse<void>> activateUser(String targetUsername) async {
    try {
      final response = await client.dio.put(
        '/changeState/activate',
        data: {'targetUsername': targetUsername},
      );

      if (response.statusCode == 200) {
        return ApiResponse.success(null);
      } else {
        return ApiResponse.error(
          response.statusMessage ?? 'Falha ao ativar usuário',
        );
      }
    } on DioException catch (e) {
      return ApiResponse.error(e.message ?? 'Erro de rede');
    } catch (e) {
      return ApiResponse.error(e.toString());
    }
  }

  Future<ApiResponse<void>> deactivateUser(String targetUsername) async {
    try {
      final response = await client.dio.put(
        '/changeState/deactivate',
        data: {'targetUsername': targetUsername},
      );

      if (response.statusCode == 200) {
        return ApiResponse.success(null);
      } else {
        return ApiResponse.error(
          response.statusMessage ?? 'Falha ao desativar usuário',
        );
      }
    } on DioException catch (e) {
      return ApiResponse.error(e.message ?? 'Erro de rede');
    } catch (e) {
      return ApiResponse.error(e.toString());
    }
  }

  Future<ApiResponse<void>> suspendUser(String targetUsername) async {
    try {
      final response = await client.dio.put(
        '/changeState/suspend',
        data: {'targetUsername': targetUsername},
      );

      if (response.statusCode == 200) {
        return ApiResponse.success(null);
      } else {
        return ApiResponse.error(
          response.statusMessage ?? 'Falha ao suspender usuário',
        );
      }
    } on DioException catch (e) {
      return ApiResponse.error(e.message ?? 'Erro de rede');
    } catch (e) {
      return ApiResponse.error(e.toString());
    }
  }

  Future<ApiResponse<void>> deleteUser(String targetUsername) async {
    try {
      final response = await client.dio.delete(
        '/deleteAccount',
        data: {'targetUsername': targetUsername},
      );

      if (response.statusCode == 200) {
        return ApiResponse.success(null);
      } else {
        return ApiResponse.error(
          response.statusMessage ?? 'Falha ao apagar usuário',
        );
      }
    } on DioException catch (e) {
      return ApiResponse.error(e.message ?? 'Erro de rede');
    } catch (e) {
      return ApiResponse.error(e.toString());
    }
  }
}
