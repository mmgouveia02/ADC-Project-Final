import 'dart:convert';
import 'package:dio/dio.dart';
import '../models/worksheets/worksheet_summary.dart';
import '../models/worksheets/worksheet_import.dart';
import '../models/worksheets/adjudicate_data.dart';
import '../models/worksheets/detailed_execution_sheet.dart';
import 'api_client.dart';
import '../models/api_response.dart';

class WorksheetService {
  final ApiClient client;

  WorksheetService({required String token}) : client = ApiClient(token: token);

  Future<ApiResponse<void>> importWorksheet(WorksheetData data) async {
    try {
      final response = await client.dio.post(
        '/worksheet/import',
        data: jsonEncode(data.toJson()),
      );
      return ApiResponse.success(null);
    } on DioException catch (e) {
      return ApiResponse.error(e.response?.data?.toString() ?? 'Erro ao importar');
    } catch (e) {
      return ApiResponse.error(e.toString());
    }
  }

  Future<ApiResponse<void>> deleteWorksheet(int worksheetId) async {
    try {
      final response = await client.dio.post(
        '/worksheet/delete',
        data: jsonEncode(worksheetId),
      );
      return ApiResponse.success(null);
    } on DioException catch (e) {
      return ApiResponse.error(e.response?.data?.toString() ?? 'Erro ao apagar');
    } catch (e) {
      return ApiResponse.error(e.toString());
    }
  }

  Future<ApiResponse<void>> adjudicateWorksheet(AdjudicateData data) async {
    try {
      final response = await client.dio.post(
        '/worksheet/adjudicate',
        data: jsonEncode(data.toJson()),
      );
      return ApiResponse.success(null);
    } on DioException catch (e) {
      return ApiResponse.error(e.response?.data?.toString() ?? 'Erro na adjudicação');
    } catch (e) {
      return ApiResponse.error(e.toString());
    }
  }

  Future<ApiResponse<WorksheetSummary>> viewGenWorksheet(int worksheetId) async {
    try {
      final response = await client.dio.post(
        '/worksheet/viewGenWorksheet',
        data: jsonEncode(worksheetId),
      );
      return ApiResponse.success(WorksheetSummary.fromJson(response.data));
    } on DioException catch (e) {
      return ApiResponse.error(e.response?.data?.toString() ?? 'Erro ao visualizar');
    } catch (e) {
      return ApiResponse.error(e.toString());
    }
  }

  Future<ApiResponse<WorksheetSummary>> viewDetWorksheet(int worksheetId) async {
    try {
      final response = await client.dio.post(
        '/worksheet/viewDetWorksheet',
        data: jsonEncode(worksheetId),
      );
      return ApiResponse.success(WorksheetSummary.fromJson(response.data));
    } on DioException catch (e) {
      return ApiResponse.error(e.response?.data?.toString() ?? 'Erro ao visualizar detalhe');
    } catch (e) {
      return ApiResponse.error(e.toString());
    }
  }

  Future<ApiResponse<List<WorksheetSummary>>> searchGenWorksheets({Map<String, String>? filters}) async {
    try {
      final response = await client.dio.post(
        '/worksheet/searchGen',
        data: jsonEncode(filters ?? {}),
        options: Options(
          validateStatus: (_) => true,
        ),
      );

      // agora podemos ver statusCode sem exceptions
      if (response.statusCode == 200) {
        final list = (response.data as List)
            .map((item) => WorksheetSummary.fromJson(item))
            .toList();
        return ApiResponse.success(list);

      } else if (response.statusCode == 500) {
        // servidor deu “messy cat” – devolve lista vazia
        return ApiResponse.success(<WorksheetSummary>[]);

      } else {
        // qualquer outro erro HTTP
        return ApiResponse.error('Erro ${response.statusCode}: ${response.data}');
      }

    } on DioException catch (e) {
      return ApiResponse.error(e.message ?? 'Erro de rede');
    } catch (e) {
      return ApiResponse.error(e.toString());
    }
  }


  Future<ApiResponse<List<WorksheetSummary>>> searchDetWorksheets({Map<String, String>? filters}) async {
    try {
      final response = await client.dio.post(
        '/worksheet/searchDet',
        data: jsonEncode(filters ?? {}),
      );
      final list = (response.data as List)
          .map((item) => WorksheetSummary.fromJson(item))
          .toList();
      return ApiResponse.success(list);
    } on DioException catch (e) {
      return ApiResponse.error(e.response?.data?.toString() ?? 'Erro ao pesquisar detalhe');
    } catch (e) {
      return ApiResponse.error(e.toString());
    }
  }

  Future<ApiResponse<DetailedExecutionSheet>> getExecutionSheet(int worksheetId) async {
    try {
      final response = await client.dio.get(
        '/executionsheet/get/$worksheetId',
      );
      return ApiResponse.success(
        DetailedExecutionSheet.fromJson(response.data),
      );
    } on DioException catch (e) {
      return ApiResponse.error(e.response?.data?.toString() ?? 'Erro ao obter sheet');
    } catch (e) {
      return ApiResponse.error(e.toString());
    }
  }
}
