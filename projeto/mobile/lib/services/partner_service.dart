import 'package:dio/dio.dart';
import '../models/api_response.dart';
import '../models/partner_request.dart';
import 'api_client.dart';

class PartnerService {
  final String token;
  final ApiClient client;

  PartnerService({required this.token}) : client = ApiClient(token: token);

  Future<ApiResponse<List<PartnerRequest>>> getPartnerRequests() async {
    try {
      final response = await client.dio.get('/partners/listApprovalRequests');
      final data = response.data as List;
      final requests = data
          .map((json) => PartnerRequest.fromJson(json))
          .toList();
      return ApiResponse.success(requests);
    } on DioException catch (e) {
      final msg = e.response?.data?.toString() ?? 'Erro desconhecido';
      return ApiResponse.error('Erro ao obter pedidos: $msg');
    } catch (e) {
      return ApiResponse.error('Erro inesperado: $e');
    }
  }

  Future<ApiResponse<void>> acceptRequest(PartnerRequest request) async {
    try {
      final response = await client.dio.put(
        '/partners/approvePartnerOperator',
        data: {
          'username': request.username,
          'partnerName': request.partnerName,
        },
        options: Options(responseType: ResponseType.plain),
      );
      return response.statusCode == 200
          ? ApiResponse.success(null)
          : ApiResponse.error('Erro ao aceitar pedido.');
    } catch (e) {
      return ApiResponse.error('Erro ao aceitar pedido.');
    }
  }

  Future<ApiResponse<void>> rejectRequest(PartnerRequest request) async {
    try {
      final response = await client.dio.put(
        '/partners/rejectPartnerOperator',
        data: {
          'username': request.username,
          'partnerName': request.partnerName,
        },
        options: Options(responseType: ResponseType.plain),
      );
      return response.statusCode == 200
          ? ApiResponse.success(null)
          : ApiResponse.error('Erro ao rejeitar pedido.');
    } catch (e) {
      return ApiResponse.error('Erro ao rejeitar pedido.');
    }
  }
}