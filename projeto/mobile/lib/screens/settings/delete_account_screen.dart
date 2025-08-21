import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../utils/session_notifier.dart';
import '../../services/user_service.dart';
import '../welcome_screen.dart';

class DeleteAccountScreen extends StatefulWidget {
  const DeleteAccountScreen({Key? key}) : super(key: key);

  @override
  State<DeleteAccountScreen> createState() => _DeleteAccountScreenState();
}

class _DeleteAccountScreenState extends State<DeleteAccountScreen> {
  bool _confirmed = false;
  bool _processing = false;
  String? _message;
  bool _isError = false;

  Future<void> _handleDelete() async {
    final sure = await showDialog<bool>(
      context: context,
      builder: (_) => AlertDialog(
        title: const Text('Confirmar Remoção'),
        content: const Text(
          'Esta ação irá solicitar a remoção da sua conta. '
              'Um administrador pode ter de aprovar. Deseja continuar?',
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context, false),
            child: const Text('Cancelar'),
          ),
          ElevatedButton(
            style: ElevatedButton.styleFrom(backgroundColor: Colors.red),
            onPressed: () => Navigator.pop(context, true),
            child: const Text('Confirmar'),
          ),
        ],
      ),
    );

    if (sure != true) return;

    setState(() => _processing = true);

    final notifier = context.read<SessionNotifier>();
    final token = notifier.session?.token;
    final username = notifier.session?.username;

    if (token == null || username == null) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Sessão inválida.')),
      );
      setState(() => _processing = false);
      return;
    }

    try {
      final username = context.read<SessionNotifier>().session?.username;
      final success = await UserService(token: token).requestAccountRemoval(username: username!);


      if (success) {
        await notifier.logout();
        if (context.mounted) {
          Navigator.pushAndRemoveUntil(
            context,
            MaterialPageRoute(builder: (_) => const WelcomeScreen()),
                (_) => false,
          );
        }
      } else {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Falha ao solicitar remoção da conta.')),
        );
      }
    } catch (e) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Erro: ${e.toString()}')),
      );
    } finally {
      if (mounted) {
        setState(() => _processing = false);
      }
    }
  }


  @override
  Widget build(BuildContext context) {
    const red = Color(0xFFDC3545);

    return Scaffold(
      appBar: AppBar(
        title: const Text('Delete Account'),
        backgroundColor: red,
      ),
      body: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Card(
              elevation: 1,
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Container(
                    decoration: BoxDecoration(
                      color: red.withOpacity(0.1),
                      borderRadius: const BorderRadius.vertical(top: Radius.circular(8)),
                    ),
                    padding: const EdgeInsets.all(16),
                    child: Row(
                      children: const [
                        Icon(Icons.warning, color: red),
                        SizedBox(width: 8),
                        Expanded(
                          child: Text(
                            'Request Account Deletion',
                            style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold, color: red),
                          ),
                        ),
                      ],
                    ),
                  ),
                  const Padding(
                    padding: EdgeInsets.all(16),
                    child: Text(
                      'This will request the deletion of your Watch Tower account. '
                          'It may require approval by an administrator. This action cannot be undone.',
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 16),
            Row(
              children: [
                Checkbox(
                  value: _confirmed,
                  onChanged: (v) => setState(() => _confirmed = v ?? false),
                ),
                const Expanded(
                  child: Text('I understand and want to request deletion'),
                ),
              ],
            ),
            if (_message != null)
              Padding(
                padding: const EdgeInsets.only(top: 12),
                child: Text(
                  _message!,
                  style: TextStyle(
                    color: _isError ? Colors.red : Colors.green,
                    fontWeight: FontWeight.bold,
                  ),
                ),
              ),
            const Spacer(),
            SizedBox(
              width: double.infinity,
              child: ElevatedButton(
                onPressed: (_confirmed && !_processing) ? _handleDelete : null,
                style: ElevatedButton.styleFrom(backgroundColor: red),
                child: _processing
                    ? const SizedBox(
                  height: 20,
                  width: 20,
                  child: CircularProgressIndicator(
                    color: Colors.white,
                    strokeWidth: 2,
                  ),
                )
                    : const Text('Request Deletion'),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
