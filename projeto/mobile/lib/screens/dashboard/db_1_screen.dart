import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../utils/session_notifier.dart';
import '../../services/worksheet_service.dart';
import '../../models/worksheets/worksheet_summary.dart';

class Db1Screen extends StatefulWidget {
  const Db1Screen({Key? key}) : super(key: key);

  @override
  State<Db1Screen> createState() => _Db1ScreenState();
}

class _Db1ScreenState extends State<Db1Screen> {
  late WorksheetService _wsService;
  List<WorksheetSummary> _allWorks = [];
  List<WorksheetSummary> _filteredWorks = [];
  bool _loading = true;
  String? _error;
  final TextEditingController _searchCtrl = TextEditingController();

  @override
  void initState() {
    super.initState();
    final token = context.read<SessionNotifier>().session!.token;
    _wsService = WorksheetService(token: token);
    _fetchAll();
    _searchCtrl.addListener(_filterLocal);
  }

  Future<void> _fetchAll() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    final resp = await _wsService.searchGenWorksheets();
    if (resp.success && resp.data != null) {
      _allWorks = resp.data!;
      _filteredWorks = List.from(_allWorks);
      setState(() {
        _loading = false;
      });
    } else {
      setState(() {
        _loading = false;
        _error = resp.error;
      });
    }
  }

  void _filterLocal() {
    final query = _searchCtrl.text.toLowerCase();
    setState(() {
      _filteredWorks = _allWorks.where((ws) {
        final id = ws.id.toString();
        return id.contains(query) ||
            ws.posaCode.toLowerCase().contains(query) ||
            ws.pospCode.toLowerCase().contains(query) ||
            ws.serviceProviderId.toString().contains(query) ||
            ws.issueDate.toLowerCase().contains(query) ||
            ws.startingDate.toLowerCase().contains(query) ||
            ws.finishingDate.toLowerCase().contains(query);
      }).toList();
    });
  }

  void _confirmDelete(int id) {
    showDialog(
      context: context,
      builder: (_) => AlertDialog(
        title: Text('Apagar ficha #$id?'),
        content: Text('Tens a certeza que queres apagar esta ficha?'),
        actions: [
          TextButton(onPressed: () => Navigator.pop(context), child: Text('Cancelar')),
          TextButton(
            onPressed: () async {
              Navigator.pop(context);
              final r = await _wsService.deleteWorksheet(id);
              if (r.success) {
                await _fetchAll();
              } else {
                ScaffoldMessenger.of(context).showSnackBar(
                  SnackBar(content: Text('Erro ao apagar: ${r.error}')),
                );
              }
            },
            child: Text('Apagar', style: TextStyle(color: Colors.red)),
          ),
        ],
      ),
    );
  }

  void _openWorksheetDetails(BuildContext context, WorksheetSummary sheet) {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(16)),
      ),
      builder: (context) {
        return Padding(
          padding: const EdgeInsets.all(16.0),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text('Ficha ${sheet.id}', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
              SizedBox(height: 12),
              Text('POSA: ${sheet.posaCode} - ${sheet.posaDescription}'),
              Text('POSP: ${sheet.pospCode} - ${sheet.pospDescription}'),
              Text('Data Início: ${sheet.startingDate}'),
              Text('Data Fim: ${sheet.finishingDate}'),
              Text('Data Emissão: ${sheet.issueDate}'),
              Text('ID Prestador: ${sheet.serviceProviderId}'),
              Text('ID Utilizador: ${sheet.issuingUserId}'),
              SizedBox(height: 16),
              Align(
                alignment: Alignment.centerRight,
                child: TextButton(
                  onPressed: () => Navigator.of(context).pop(),
                  child: Text('Fechar'),
                ),
              ),
            ],
          ),
        );
      },
    );
  }

  @override
  void dispose() {
    _searchCtrl.removeListener(_filterLocal);
    _searchCtrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text('Ver Fichas', style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold)),
          SizedBox(height: 4),
          Text('Gerir e visualizar fichas de trabalho de gestão florestal.', style: TextStyle(color: Colors.grey[700])),
          SizedBox(height: 16),
          Text('Pesquisar Fichas', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600)),
          SizedBox(height: 8),
          Row(
            children: [
              Expanded(
                child: Container(
                  decoration: BoxDecoration(
                    border: Border.all(color: Colors.grey.shade300),
                    borderRadius: BorderRadius.circular(8),
                  ),
                  child: TextField(
                    controller: _searchCtrl,
                    decoration: InputDecoration(
                      hintText: 'ID, POSA code, POSP code, provider ID…',
                      prefixIcon: Icon(Icons.search, color: Colors.grey),
                      border: InputBorder.none,
                      contentPadding: EdgeInsets.symmetric(vertical: 14, horizontal: 12),
                    ),
                  ),
                ),
              ),
              SizedBox(width: 8),
              ElevatedButton(
                onPressed: _fetchAll,
                style: ElevatedButton.styleFrom(
                  backgroundColor: Colors.green[700],
                  padding: EdgeInsets.symmetric(vertical: 14, horizontal: 20),
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
                ),
                child: Text('Atualizar'),
              ),
            ],
          ),
          SizedBox(height: 4),
          Text('Pesquise por ID, POSA code, POSP code ou provider ID para filtrar as fichas.', style: TextStyle(fontSize: 12, color: Colors.grey[600])),
          SizedBox(height: 16),
          Expanded(
            child: _loading
                ? Center(child: CircularProgressIndicator())
                : _error != null
                ? Center(child: Text('Erro: $_error'))
                : _filteredWorks.isEmpty
                ? Center(child: Text('Não há fichas no momento'))
                : Scrollbar(
              thumbVisibility: true,
              child: SingleChildScrollView(
                scrollDirection: Axis.horizontal,
                child: Container(
                  decoration: BoxDecoration(
                    border: Border.all(color: Colors.grey.shade300),
                    borderRadius: BorderRadius.circular(8),
                  ),
                  child: SingleChildScrollView(
                    scrollDirection: Axis.vertical,
                    child: DataTable(
                      headingRowColor: MaterialStateProperty.resolveWith((_) => Colors.grey.shade200),
                      columns: const [
                        DataColumn(label: Text('ID')),
                        DataColumn(label: Text('POSA Code')),
                        DataColumn(label: Text('POSP Code')),
                        DataColumn(label: Text('Provider ID')),
                        DataColumn(label: Text('Issue Date')),
                        DataColumn(label: Text('Period')),
                        DataColumn(label: Text('Ações')),
                      ],
                      rows: _filteredWorks.map((ws) {
                        return DataRow(cells: [
                          DataCell(Text(ws.id.toString())),
                          DataCell(Text(ws.posaCode)),
                          DataCell(Text(ws.pospCode)),
                          DataCell(Text(ws.serviceProviderId.toString())),
                          DataCell(Row(children: [
                            Icon(Icons.calendar_today, size: 14, color: Colors.grey),
                            SizedBox(width: 4),
                            Text(ws.issueDate),
                          ])),
                          DataCell(Text('${ws.startingDate} → ${ws.finishingDate}')),
                          DataCell(Row(children: [
                            IconButton(
                              icon: Icon(Icons.remove_red_eye),
                              onPressed: () => _openWorksheetDetails(context, ws),
                            ),
                            IconButton(
                              icon: Icon(Icons.delete, color: Colors.red),
                              onPressed: () => _confirmDelete(ws.id),
                            ),
                          ])),
                        ]);
                      }).toList(),
                    ),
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
