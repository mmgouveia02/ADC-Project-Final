import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../../utils/session_notifier.dart';
import '../../../services/partner_service.dart';
import '../../../models/partner_request.dart';

class Partner1Screen extends StatefulWidget {
  const Partner1Screen({Key? key}) : super(key: key);

  @override
  State<Partner1Screen> createState() => _Partner1ScreenState();
}

class _Partner1ScreenState extends State<Partner1Screen> {
  late PartnerService _partnerService;
  List<PartnerRequest> _requests = [];
  bool _loading = true;
  String? _error;

  @override
  void initState() {
    super.initState();
    final token = context.read<SessionNotifier>().session!.token;
    _partnerService = PartnerService(token: token);
    _fetchRequests();
  }

  Future<void> _fetchRequests() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    final resp = await _partnerService.getPartnerRequests();
    if (resp.success && resp.data != null) {
      setState(() {
        _requests = resp.data!;
        _loading = false;
      });
    } else {
      setState(() {
        _loading = false;
        _error = 'Erro ao obter pedidos';
      });
    }
  }

  void _acceptRequest(PartnerRequest request) async {
    final resp = await _partnerService.acceptRequest(request);
    if (resp.success) {
      _fetchRequests();
    } else {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(resp.error ?? 'Erro ao aceitar.')),
      );
    }
  }

  void _rejectRequest(PartnerRequest request) async {
    final resp = await _partnerService.rejectRequest(request);
    if (resp.success) {
      _fetchRequests();
    } else {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(resp.error ?? 'Erro ao rejeitar.')),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.all(16.0),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text('Pedidos de Aprovação', style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold)),
          const SizedBox(height: 8),
          const Text(
            'Este painel permite aos administradores de sistema rever e gerir pedidos de Operadores Parceiros que procuram associar-se a uma Organização Parceira.',
            style: TextStyle(color: Colors.grey),
          ),
          const SizedBox(height: 16),
          Expanded(
            child: _loading
                ? const Center(child: CircularProgressIndicator())
                : _error != null
                ? Center(child: Text(_error!))
                : _requests.isEmpty
                ? const Center(child: Text('Sem pedidos no momento.'))
                : ListView.separated(
              itemCount: _requests.length,
              separatorBuilder: (_, __) => const SizedBox(height: 12),
              itemBuilder: (context, index) {
                final r = _requests[index];
                return Container(
                  padding: const EdgeInsets.all(16),
                  decoration: BoxDecoration(
                    border: Border.all(color: Colors.grey.shade300),
                    borderRadius: BorderRadius.circular(8),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        children: [
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                const Text('Nome de Utilizador', style: TextStyle(fontSize: 12, color: Colors.grey)),
                                const SizedBox(height: 2),
                                Text(r.username, style: const TextStyle(fontWeight: FontWeight.w500)),
                              ],
                            ),
                          ),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                const Text('Parceiro', style: TextStyle(fontSize: 12, color: Colors.grey)),
                                const SizedBox(height: 2),
                                Text(r.partnerName, style: const TextStyle(fontWeight: FontWeight.w500)),
                              ],
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 20),
                      Row(
                        mainAxisAlignment: MainAxisAlignment.end,
                        children: [
                          ElevatedButton(
                            style: ElevatedButton.styleFrom(
                              backgroundColor: Colors.green.shade700,
                              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                              textStyle: const TextStyle(fontSize: 12),
                            ),
                            onPressed: () => _acceptRequest(r),
                            child: const Text('Aceitar', style: TextStyle(color: Colors.white)),
                          ),
                          const SizedBox(width: 8),
                          ElevatedButton(
                            style: ElevatedButton.styleFrom(
                              backgroundColor: Colors.red.shade600,
                              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                              textStyle: const TextStyle(fontSize: 12),
                            ),
                            onPressed: () => _rejectRequest(r),
                            child: const Text('Rejeitar', style: TextStyle(color: Colors.white)),
                          ),
                        ],
                      ),
                    ],
                  ),
                );
              },
            ),
          ),
        ],
      ),
    );
  }
}
