import 'package:flutter/material.dart';

class Home2Screen extends StatelessWidget {
  const Home2Screen({Key? key}) : super(key: key);

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Scaffold(
      appBar: AppBar(
        leading: Padding(
          padding: const EdgeInsets.only(left: 16),
          child: Image.asset('assets/images/logo.png', width: 32, height: 32),
        ),
        title: const Text('Watch Tower'),
        backgroundColor: theme.scaffoldBackgroundColor,
        elevation: 0,
        actions: [
          IconButton(
            icon: const Icon(Icons.close, color: Colors.grey),
            onPressed: () {
              Navigator.pushReplacementNamed(context, '/home');
            },
          ),
        ],
      ),
      backgroundColor: Colors.grey.shade100,
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Center(
              child: Column(
                children: [
                  Text(
                    'Projetos em Desenvolvimento',
                    style: theme.textTheme.headlineMedium?.copyWith(
                      color: Colors.blue.shade800,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                  const SizedBox(height: 8),
                  Text(
                    'Acompanhe o progresso dos projetos ativos de gestão florestal e prevenção de incêndios.',
                    textAlign: TextAlign.center,
                    style: theme.textTheme.bodyMedium,
                  ),
                ],
              ),
            ),
            const SizedBox(height: 24),

            // Barra de pesquisa
            TextField(
              decoration: InputDecoration(
                hintText: 'Pesquisar projetos...',
                prefixIcon: const Icon(Icons.search),
                filled: true,
                fillColor: Colors.white,
                border: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(8),
                  borderSide: BorderSide(color: Colors.grey.shade300),
                ),
              ),
            ),

            const SizedBox(height: 24),

            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(12),
                boxShadow: const [BoxShadow(color: Colors.black12, blurRadius: 8)],
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      const Icon(Icons.access_time, color: Colors.blue, size: 20),
                      const SizedBox(width: 8),
                      Chip(
                        label: Text('Tecnologia', style: theme.textTheme.labelSmall),
                        backgroundColor: Colors.blue.shade50,
                      ),
                      const SizedBox(width: 8),
                      Chip(
                        label: Text('No Prazo', style: theme.textTheme.labelSmall),
                        backgroundColor: Colors.green.shade50,
                      ),
                    ],
                  ),
                  const SizedBox(height: 8),
                  Text(
                    'Rede Inteligente da Região do Minho',
                    style: theme.textTheme.titleMedium,
                  ),
                  const SizedBox(height: 4),
                  Text(
                    'Implementação de rede de sensores avançados nas florestas do Minho.',
                    style: theme.textTheme.bodySmall,
                  ),
                  const Divider(height: 20),
                  Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      LinearProgressIndicator(value: 0.65, color: Colors.blue),
                      const SizedBox(height: 8),
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          _info('Início', '15/01/2024'),
                          _info('Conclusão', '30/06/2024'),
                          _info('Localização', 'Braga'),
                          _info('Equipa', '10 membros'),
                        ],
                      ),
                      const SizedBox(height: 12),
                      Text('Orçamento Utilizado', style: theme.textTheme.bodyMedium),
                      const SizedBox(height: 4),
                      LinearProgressIndicator(value: 0.65, color: Colors.blue.shade200),
                      const SizedBox(height: 4),
                      Text('€247 mil / €380 mil', style: theme.textTheme.bodySmall),
                    ],
                  ),
                  const SizedBox(height: 16),
                  ElevatedButton(
                    style: ElevatedButton.styleFrom(backgroundColor: Colors.blue),
                    onPressed: () {},
                    child: const Text('Ver Detalhes'),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 24),

            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(12),
                boxShadow: const [BoxShadow(color: Colors.black12, blurRadius: 8)],
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      const Icon(Icons.access_time, color: Colors.blue, size: 20),
                      const SizedBox(width: 8),
                      Chip(
                        label: Text('Restauração', style: theme.textTheme.labelSmall),
                        backgroundColor: Colors.orange.shade50,
                      ),
                      const SizedBox(width: 8),
                      Chip(
                        label: Text('Atrasado', style: theme.textTheme.labelSmall),
                        backgroundColor: Colors.red.shade50,
                      ),
                    ],
                  ),
                  const SizedBox(height: 8),
                  Text(
                    'Reflorestação da Beira Interior',
                    style: theme.textTheme.titleMedium,
                  ),
                  const SizedBox(height: 4),
                  Text(
                    'Reflorestação em grande escala com espécies nativas.',
                    style: theme.textTheme.bodySmall,
                  ),
                  const Divider(height: 20),
                  Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      LinearProgressIndicator(value: 0.65, color: Colors.blue),
                      const SizedBox(height: 8),
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          _info('Início', '07/08/2023'),
                          _info('Conclusão', '30/05/2025'),
                          _info('Localização', 'Covilhã'),
                          _info('Equipa', '6 membros'),
                        ],
                      ),
                      const SizedBox(height: 12),
                      Text('Orçamento Utilizado', style: theme.textTheme.bodyMedium),
                      const SizedBox(height: 4),
                      LinearProgressIndicator(value: 0.65, color: Colors.blue.shade200),
                      const SizedBox(height: 4),
                      Text('€192 mil / €290 mil', style: theme.textTheme.bodySmall),
                    ],
                  ),
                  const SizedBox(height: 16),
                  ElevatedButton(
                    style: ElevatedButton.styleFrom(backgroundColor: Colors.blue),
                    onPressed: () {},
                    child: const Text('Ver Detalhes'),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _info(String title, String subtitle) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(title, style: const TextStyle(fontSize: 12, color: Colors.grey)),
        Text(subtitle, style: const TextStyle(fontSize: 14, fontWeight: FontWeight.bold)),
      ],
    );
  }
}