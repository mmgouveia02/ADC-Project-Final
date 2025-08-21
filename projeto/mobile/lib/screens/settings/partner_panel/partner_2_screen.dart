import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../../utils/session_notifier.dart';
import '../../../services/worksheet_service.dart';
import '../../../models/worksheets/worksheet_summary.dart';
import '../../../models/worksheets/detailed_execution_sheet.dart';

class Partner2Screen extends StatefulWidget {
  const Partner2Screen({Key? key}) : super(key: key);

  @override
  State<Partner2Screen> createState() => _Partner2ScreenState();
}

class _Partner2ScreenState extends State<Partner2Screen> {
  late WorksheetService _wsService;
  List<WorksheetSummary> _worksheets = [];
  WorksheetSummary? _selectedSummary;
  int? _selectedWorksheetId;
  DetailedExecutionSheet? _executionSheet;
  Map<int, int> _execCounts = {};

  @override
  void initState() {
    super.initState();
    final token = context.read<SessionNotifier>().session!.token;
    _wsService = WorksheetService(token: token);
    _loadWorksheets();
  }

  Future<void> _loadWorksheets() async {
    final resp = await _wsService.searchGenWorksheets();
    if (resp.success && resp.data != null) {
      final list = resp.data!;
      setState(() => _worksheets = list);

      for (var ws in list) {
        final sheetResp = await _wsService.getExecutionSheet(ws.id);
        if (sheetResp.success && sheetResp.data != null) {
          final total = sheetResp.data!.polygonsOperations
              .fold<int>(0, (sum, p) => sum + p.operations.length);
          _execCounts[ws.id] = total;
          setState(() {
            _execCounts[ws.id] = total;
          });
        } else {
          _execCounts[ws.id] = 0;
          setState(() {
            _execCounts[ws.id] = 0;
          });
        }
      }
    } else {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Erro ao carregar worksheets: ${resp.error}')),
      );
    }
  }

  Future<void> _onWorksheetChanged(int? id) async {
    if (id == null) return;
    final summary = _worksheets.firstWhere((ws) => ws.id == id);
    setState(() {
      _selectedWorksheetId = id;
      _selectedSummary = summary;
      _executionSheet = null;
    });
    final resp = await _wsService.getExecutionSheet(id);
    if (resp.success && resp.data != null) {
      final sheet = resp.data!;
      final totalOps = sheet.polygonsOperations
          .fold<int>(0, (sum, poly) => sum + poly.operations.length);
      setState(() {
        _executionSheet = sheet;
        _execCounts[id] = totalOps;
      });
    } else {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Erro ao obter execution sheet: ${resp.error}')),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text('Execution Sheets Management', style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold)),
          const SizedBox(height: 4),
          Text(
            'Manage and monitor execution of operations for each worksheet.',
            style: TextStyle(color: Colors.grey[700]),
          ),
          const SizedBox(height: 16),
          const Text('Select Worksheet', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600)),
          const SizedBox(height: 8),
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 4),
            decoration: BoxDecoration(
              border: Border.all(color: Colors.grey.shade300),
              borderRadius: BorderRadius.circular(8),
            ),
            child: DropdownButtonHideUnderline(
              child: DropdownButton<int>(
                value: _selectedWorksheetId,
                hint: const Text('Select a worksheet...'),
                isExpanded: true,
                items: _worksheets.map((ws) {
                  final label = 'Worksheet ${ws.id} – ${ws.posaCode}';
                  final opsCount = _execCounts[ws.id] ?? 0;
                  return DropdownMenuItem<int>(
                    value: ws.id,
                    child: Row(
                      children: [
                        Expanded(child: Text(label, overflow: TextOverflow.ellipsis)),
                        const SizedBox(width: 8),
                        Container(
                          padding: const EdgeInsets.symmetric(vertical: 2, horizontal: 6),
                          decoration: BoxDecoration(
                            color: Colors.grey.shade200,
                            borderRadius: BorderRadius.circular(4),
                          ),
                          child: Text('$opsCount ops', style: const TextStyle(fontSize: 12)),
                        ),
                      ],
                    ),
                  );
                }).toList(),
                onChanged: _onWorksheetChanged,
              ),
            ),
          ),
          const SizedBox(height: 16),
          if (_executionSheet != null && _selectedSummary != null) ...[
            Container(
              width: double.infinity,
              padding: const EdgeInsets.symmetric(vertical: 12),
              decoration: BoxDecoration(
                color: const Color(0xFFF3E5F5),
                borderRadius: BorderRadius.circular(8),
              ),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceEvenly,
                children: [
                  _InfoPair(label: 'Worksheet ID', value: _selectedSummary!.id.toString()),
                  _InfoPair(label: 'POSA', value: _selectedSummary!.posaCode),
                  _InfoPair(label: 'Operações', value: '${_executionSheet!.polygonsOperations.fold<int>(0, (sum, poly) => sum + poly.operations.length)} operações'),
                ],
              ),
            ),
            const SizedBox(height: 12),
            Expanded(
              child: ListView(
                children: _executionSheet!.polygonsOperations.map((poly) => _PolygonCard(poly: poly)).toList(),
              ),
            ),
          ] else if (_selectedWorksheetId != null) ...[
            Expanded(
              child: Card(
                shape: RoundedRectangleBorder(
                  side: BorderSide(color: Colors.grey.shade400),
                  borderRadius: BorderRadius.circular(8),
                ),
                child: const Padding(
                  padding: EdgeInsets.symmetric(vertical: 40, horizontal: 24),
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Icon(Icons.description_outlined, size: 48, color: Colors.grey),
                      SizedBox(height: 16),
                      Text('Nenhuma ficha de execução encontrada para esta ficha.', textAlign: TextAlign.center, style: TextStyle(color: Colors.grey, fontSize: 14)),
                      SizedBox(height: 8),
                      Text('Clique em “Criar Ficha de Execução” para gerar uma para esta ficha.', textAlign: TextAlign.center, style: TextStyle(color: Colors.grey, fontSize: 12)),
                    ],
                  ),
                ),
              ),
            ),
          ],
        ],
      ),
    );
  }
}

class _InfoPair extends StatelessWidget {
  final String label;
  final String value;
  const _InfoPair({Key? key, required this.label, required this.value}) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(label, style: TextStyle(fontSize: 12, color: Colors.grey[700])),
        const SizedBox(height: 2),
        Text(value, style: const TextStyle(fontWeight: FontWeight.bold)),
      ],
    );
  }
}

class _PolygonCard extends StatelessWidget {
  final PolygonOperation poly;
  const _PolygonCard({Key? key, required this.poly}) : super(key: key);

  Color _statusColor(String status) {
    switch (status.toLowerCase()) {
      case 'completed':
        return Colors.green;
      case 'ongoing':
      case 'in progress':
        return Colors.blue;
      default:
        return Colors.grey;
    }
  }

  @override
  Widget build(BuildContext context) {
    return Card(
      margin: const EdgeInsets.only(bottom: 12),
      child: Padding(
        padding: const EdgeInsets.all(12),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text('Polygon ${poly.polygonId}', style: const TextStyle(fontWeight: FontWeight.bold)),
            const SizedBox(height: 8),
            SingleChildScrollView(
              scrollDirection: Axis.horizontal,
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      _cell('Operation', 120, isHeader: true),
                      _cell('Unique Key', 100, isHeader: true),
                      _cell('Status', 100, isHeader: true),
                      _cell('Start Date', 100, isHeader: true),
                      _cell('End Date', 100, isHeader: true),
                      _cell('Actions', 120, isHeader: true),
                    ],
                  ),
                  const Divider(),
                  ...poly.operations.map((op) {
                    final statusColor = _statusColor(op.status);
                    return Padding(
                      padding: const EdgeInsets.symmetric(vertical: 6),
                      child: Row(
                        children: [
                          _cell('Op ${op.operationId}', 120),
                          _cell('${poly.polygonId}-${op.operationId}-0', 100),
                          Container(
                            width: 100,
                            child: Text(
                              op.status.toUpperCase(),
                              style: TextStyle(color: statusColor, fontWeight: FontWeight.w600),
                            ),
                          ),
                          _cell(op.startingDate ?? '—', 100),
                          _cell(op.finishingDate ?? '—', 100),
                          Container(
                            width: 120,
                            child: Row(
                              children: [
                                Icon(Icons.remove_red_eye, size: 16, color: Colors.grey[700]),
                                const SizedBox(width: 8),
                                Container(
                                  padding: const EdgeInsets.symmetric(vertical: 2, horizontal: 6),
                                  decoration: BoxDecoration(
                                    color: statusColor.withOpacity(0.1),
                                    borderRadius: BorderRadius.circular(4),
                                  ),
                                  child: Text(
                                    op.status.toLowerCase() == 'ongoing' || op.status.toLowerCase() == 'in progress'
                                        ? 'In Progress'
                                        : op.status,
                                    style: TextStyle(color: statusColor, fontSize: 12),
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ],
                      ),
                    );
                  }).toList(),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _cell(String text, double width, {bool isHeader = false}) {
    return Container(
      width: width,
      padding: const EdgeInsets.only(right: 12),
      child: Text(
        text,
        style: TextStyle(
          fontWeight: isHeader ? FontWeight.bold : FontWeight.normal,
          color: isHeader ? Colors.grey[800] : Colors.grey[700],
          fontSize: isHeader ? 13 : 12,
        ),
      ),
    );
  }
}
