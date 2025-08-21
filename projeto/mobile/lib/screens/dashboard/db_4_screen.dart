import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:file_selector/file_selector.dart';
import '../../utils/session_notifier.dart';
import '../../services/worksheet_service.dart';
import '../../models/worksheets/worksheet_import.dart';
import '../../models/api_response.dart';
import 'package:provider/provider.dart';

class Db4Screen extends StatefulWidget {
  const Db4Screen({Key? key}) : super(key: key);
  @override
  State<Db4Screen> createState() => _Db4ScreenState();
}

class _Db4ScreenState extends State<Db4Screen> {
  late WorksheetService _wsService;
  bool _loading = false;

  @override
  void initState() {
    super.initState();
    final token = context.read<SessionNotifier>().session!.token;
    _wsService = WorksheetService(token: token);
  }

  Future<void> _pickAndUpload() async {
    final typeGroup = XTypeGroup(extensions: ['json', 'geojson']);
    final file = await openFile(acceptedTypeGroups: [typeGroup]);
    if (file == null) return;
    setState(() => _loading = true);

    try {
      final content = await file.readAsString();
      final Map<String, dynamic> jsonMap = jsonDecode(content);
      final worksheetData = WorksheetData.fromJson(jsonMap);
      final ApiResponse<void> resp = await _wsService.importWorksheet(worksheetData);

      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text(
            resp.success
                ? 'Worksheet importada com sucesso!'
                : 'Falha a importar: ${resp.error}',
          ),
        ),
      );
    } catch (e) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Erro a ler o ficheiro: $e')),
      );
    } finally {
      setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text('Importar Ficha',
            style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold),
          ),
          SizedBox(height: 4),
          Text(
            'Importe um ficheiro JSON/GeoJSON que contenha worksheet data',
            style: TextStyle(color: Colors.grey[700]),
          ),
          SizedBox(height: 16),
          Expanded(
            child: InkWell(
              onTap: _loading ? null : _pickAndUpload,
              child: Container(
                width: double.infinity,
                decoration: BoxDecoration(
                  border: Border.all(
                    color: _loading ? Colors.green : Colors.grey.shade400,
                    width: 2,
                  ),
                  borderRadius: BorderRadius.circular(8),
                  color: _loading ? Colors.green.shade50 : null,
                ),
                child: Center(
                  child: _loading
                      ? Column(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      CircularProgressIndicator(),
                      SizedBox(height: 12),
                      Text('A importar worksheet…'),
                    ],
                  )
                      : Column(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Icon(Icons.upload_file, size: 48, color: Colors.grey),
                      SizedBox(height: 12),
                      Text(
                        'Clique aqui ou use o botão abaixo\npara escolher um ficheiro',
                        textAlign: TextAlign.center,
                        style: TextStyle(color: Colors.grey[600]),
                      ),
                      SizedBox(height: 16),
                      ElevatedButton.icon(
                        onPressed: _pickAndUpload,
                        icon: Icon(Icons.folder_open),
                        label: Text('Selecionar ficheiro'),
                        style: ElevatedButton.styleFrom(
                          backgroundColor: Colors.green[700],
                        ),
                      ),
                      SizedBox(height: 8),
                      Text(
                        '• Supported: .geojson, .json\n'
                            '• Must be a FeatureCollection\n'
                            '• Contains geographic features with coords',
                        textAlign: TextAlign.center,
                        style: TextStyle(fontSize: 12, color: Colors.grey[500]),
                      ),
                    ],
                  ),
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }
}
