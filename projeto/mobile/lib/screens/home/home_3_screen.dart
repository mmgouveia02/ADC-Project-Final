import 'package:flutter/material.dart';

class Home3Screen extends StatelessWidget {
  const Home3Screen({Key? key}) : super(key: key);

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
                    'Notícias e Atualizações',
                    style: theme.textTheme.headlineMedium?.copyWith(
                      color: Colors.deepPurple,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                  const SizedBox(height: 8),
                  Text(
                    'Mantenha‑se informado com as últimas notícias, atualizações e desenvolvimentos da plataforma.',
                    textAlign: TextAlign.center,
                    style: theme.textTheme.bodyMedium,
                  ),
                ],
              ),
            ),
            const SizedBox(height: 24),

            // Barra de pesquisa
            SizedBox(
              height: 40,
              child: TextField(
                decoration: InputDecoration(
                  hintText: 'Pesquisar notícias...',
                  prefixIcon: const Icon(Icons.search),
                  filled: true,
                  fillColor: Colors.white,
                  contentPadding: const EdgeInsets.symmetric(vertical: 8),
                  border: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(8),
                    borderSide: BorderSide(color: Colors.grey.shade300),
                  ),
                ),
              ),
            ),
            const SizedBox(height: 32),


            Text('Artigos em Destaque', style: theme.textTheme.titleMedium),
            const SizedBox(height: 16),
            SizedBox(
              height: 400,
              child: ListView.separated(
                scrollDirection: Axis.horizontal,
                itemCount: 2,
                separatorBuilder: (_, __) => const SizedBox(width: 16),
                itemBuilder: (context, index) {
                  if (index == 0) {
                    return const _FeaturedCard1();
                  } else {
                    return const _FeaturedCard2();
                  }
                },
              ),
            ),

            const SizedBox(height: 32),
            Text('Todas as Notícias', style: theme.textTheme.titleMedium),
            const SizedBox(height: 16),
            SizedBox(
              height: 360,
              child: ListView.separated(
                scrollDirection: Axis.horizontal,
                itemCount: 4,
                padding: const EdgeInsets.only(right: 16),
                separatorBuilder: (_, __) => const SizedBox(width: 16),
                itemBuilder: (context, index) {
                  switch (index) {
                    case 0:
                      return const _NewsCard(
                        width: 280,
                        category: 'Comunidade',
                        title:
                        'Programa de Formação Comunitária Lança em 50 Municípios Portugueses',
                        description:
                        'Watch Tower expande a sua iniciativa de envolvimento comunitário para educar os residentes locais sobre técnicas de prevenção precoce de incêndios.',
                        date: '05/03/2024',
                        duration: '4 min',
                        tags: ['Community', 'Education', '+1'],
                      );
                    case 1:
                      return const _NewsCard(
                        width: 300,
                        category: 'Alerta',
                        title:
                        'Alerta Meteorológico: Condições de Alto Risco de Incêndio Esperadas Este Fim de Semana',
                        description:
                        'Dados meteorológicos indicam risco elevado de incêndio devido a altas temperaturas, baixa humidade e ventos fortes no centro de Portugal.',
                        date: '01/03/2024',
                        duration: '2 min',
                        tags: ['Weather', 'Alert', '+1'],
                      );
                    case 2:
                      return const _NewsCard(
                        width: 300,
                        category: 'Parceria',
                        title:
                        'Parceria com Agência Espacial Europeia Melhora Monitorização por Satélite',
                        description:
                        'Nova colaboração fornece acesso a imagens de satélite avançadas para capacidades melhoradas de monitorização florestal.',
                        date: '28/02/2024',
                        duration: '4 min',
                        tags: ['Partnership', 'Satellite', '+1'],
                      );
                    default:
                      return const _NewsCard(
                        width: 300,
                        category: 'Estatísticas',
                        title:
                        'Estatísticas Mensais: Relatório de Prevenção de Incêndios de Fevereiro 2024',
                        description:
                        'Visão abrangente das atividades de prevenção de incêndios, desempenho do sistema e condições ambientais para fevereiro de 2024.',
                        date: '25/02/2024',
                        duration: '6 min',
                        tags: ['Statistics', 'Performance', '+1'],
                      );
                  }
                },
              ),
            ),
            const SizedBox(height: 32),
            Container(
              width: double.infinity,
              padding: const EdgeInsets.all(24),
              decoration: BoxDecoration(
                gradient: const LinearGradient(
                  colors: [Color(0xFF7F00FF), Color(0xFF1E90FF)],
                  begin: Alignment.topLeft,
                  end: Alignment.bottomRight,
                ),
                borderRadius: BorderRadius.circular(12),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'Mantenha‑se Informado',
                    style: theme.textTheme.titleLarge
                        ?.copyWith(color: Colors.white),
                  ),
                  const SizedBox(height: 8),
                  Text(
                    'Receba as últimas notícias e atualizações da Watch Tower '
                        'diretamente no seu email.',
                    style: theme.textTheme.bodyMedium
                        ?.copyWith(color: Colors.white70),
                  ),
                  const SizedBox(height: 16),
                  Row(
                    children: [
                      Expanded(
                        child: TextField(
                          decoration: InputDecoration(
                            hintText: 'Seu email',
                            filled: true,
                            fillColor: Colors.white,
                            border: OutlineInputBorder(
                              borderRadius: BorderRadius.circular(8),
                              borderSide: BorderSide.none,
                            ),
                          ),
                        ),
                      ),
                      const SizedBox(width: 12),
                      ElevatedButton(
                        onPressed: () {},
                        style: ElevatedButton.styleFrom(
                          backgroundColor: Colors.white,
                          foregroundColor: Colors.deepPurple,
                          padding: const EdgeInsets.symmetric(
                              horizontal: 24, vertical: 16),
                          shape: RoundedRectangleBorder(
                            borderRadius: BorderRadius.circular(8),
                          ),
                        ),
                        child: const Text('Subscrever'),
                      ),
                    ],
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}


class _FeaturedCard1 extends StatelessWidget {
  const _FeaturedCard1({Key? key}) : super(key: key);
  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Container(
      width: 300,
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
              Chip(
                label: Text('História de Sucesso',
                    style: theme.textTheme.labelSmall),
                backgroundColor: Colors.green.shade50,
              ),
              const Spacer(),
              Container(
                padding:
                const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                decoration: BoxDecoration(
                  border: Border.all(color: Colors.deepPurple),
                  borderRadius: BorderRadius.circular(4),
                ),
                child:
                const Text('Destaque', style: TextStyle(fontSize: 10)),
              ),
            ],
          ),
          const SizedBox(height: 12),
          Text(
            'Watch Tower Previne Grande Incêndio Florestal na Serra da Estrela',
            style: theme.textTheme.titleMedium,
          ),
          const SizedBox(height: 8),
          Text(
            'Sistema de deteção precoce identificou com sucesso e alertou as '
                'autoridades para uma ameaça potencial de incêndio...',
            maxLines: 3,
            overflow: TextOverflow.ellipsis,
            style: theme.textTheme.bodyMedium,
          ),
          const Spacer(),
          Row(
            children: [
              const Icon(Icons.calendar_today, size: 14, color: Colors.grey),
              const SizedBox(width: 4),
              Text('16/03/2024', style: theme.textTheme.bodySmall),
              const SizedBox(width: 16),
              const Icon(Icons.access_time, size: 14, color: Colors.grey),
              const SizedBox(width: 4),
              Text('3 min', style: theme.textTheme.bodySmall),
            ],
          ),
          const SizedBox(height: 6),
          Wrap(
            spacing: 8,
            children: [
              Chip(
                label:
                Text('Prevenção', style: theme.textTheme.labelSmall),
                padding: const EdgeInsets.symmetric(
                    horizontal: 4, vertical: 2),
                visualDensity: VisualDensity.compact,
              ),
              Chip(
                label:
                Text('Tecnologia', style: theme.textTheme.labelSmall),
                padding: const EdgeInsets.symmetric(
                    horizontal: 4, vertical: 2),
                visualDensity: VisualDensity.compact,
              ),
              Chip(
                label: Text('Success', style: theme.textTheme.labelSmall),
                padding: const EdgeInsets.symmetric(
                    horizontal: 4, vertical: 2),
                visualDensity: VisualDensity.compact,
              ),
            ],
          ),
          const SizedBox(height: 6),
          ElevatedButton(
            onPressed: () {},
            style: ElevatedButton.styleFrom(
              backgroundColor: Colors.deepPurple,
              foregroundColor: Colors.white,
              padding: const EdgeInsets.symmetric(
                horizontal: 16,
                vertical: 8,
              ),
              textStyle: const TextStyle(
                fontSize: 14,
                fontWeight: FontWeight.w600,
              ),
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(8),
              ),
              minimumSize: const Size(0, 0),
            ),
            child: const Text('Ler Artigo Completo'),
          ),
        ],
      ),
    );
  }
}

class _FeaturedCard2 extends StatelessWidget {
  const _FeaturedCard2({Key? key}) : super(key: key);
  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Container(
      width: 300,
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
              Chip(
                label: Text('Tecnologia',
                    style: theme.textTheme.labelSmall),
                backgroundColor: Colors.blue.shade50,
              ),
              const Spacer(),
              Container(
                padding:
                const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                decoration: BoxDecoration(
                  border: Border.all(color: Colors.deepPurple),
                  borderRadius: BorderRadius.circular(4),
                ),
                child:
                const Text('Destaque', style: TextStyle(fontSize: 10)),
              ),
            ],
          ),
          const SizedBox(height: 12),
          Text(
            'Novo Algoritmo de IA Melhora Precisão de Detecção de Incêndios em 40%',
            style: theme.textTheme.titleMedium,
          ),
          const SizedBox(height: 8),
          Text(
            'As mais recentes atualizações de aprendizagem automática do sistema '
                'Watch Tower mostram melhorias significativas na distinção entre '
                'ameaças reais de incêndio e falsos positivos.',
            maxLines: 3,
            overflow: TextOverflow.ellipsis,
            style: theme.textTheme.bodyMedium,
          ),
          const Spacer(),
          Row(
            children: [
              const Icon(Icons.calendar_today, size: 14, color: Colors.grey),
              const SizedBox(width: 4),
              Text('10/03/2024', style: theme.textTheme.bodySmall),
              const SizedBox(width: 16),
              const Icon(Icons.access_time, size: 14, color: Colors.grey),
              const SizedBox(width: 4),
              Text('5 min', style: theme.textTheme.bodySmall),
            ],
          ),
          const SizedBox(height: 6),
          Wrap(
            spacing: 8,
            children: [
              Chip(
                label: Text('AI', style: theme.textTheme.labelSmall),
                padding: const EdgeInsets.symmetric(
                    horizontal: 4, vertical: 2),
                visualDensity: VisualDensity.compact,
              ),
              Chip(
                label:
                Text('Technology', style: theme.textTheme.labelSmall),
                padding: const EdgeInsets.symmetric(
                    horizontal: 4, vertical: 2),
                visualDensity: VisualDensity.compact,
              ),
              Chip(
                label:
                Text('Innovation', style: theme.textTheme.labelSmall),
                padding: const EdgeInsets.symmetric(
                    horizontal: 4, vertical: 2),
                visualDensity: VisualDensity.compact,
              ),
            ],
          ),
          const SizedBox(height: 6),
          ElevatedButton(
            onPressed: () {},
            style: ElevatedButton.styleFrom(
              backgroundColor: Colors.deepPurple,
              foregroundColor: Colors.white,
              padding: const EdgeInsets.symmetric(
                horizontal: 16,
                vertical: 8,
              ),
              textStyle: const TextStyle(
                fontSize: 14,
                fontWeight: FontWeight.w600,
              ),
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(8),
              ),
              minimumSize: const Size(0, 0),
            ),
            child: const Text('Ler Artigo Completo'),
          ),
        ],
      ),
    );
  }
}

class _NewsCard extends StatelessWidget {
  final double width;
  final String category;
  final String title;
  final String description;
  final String date;
  final String duration;
  final List<String> tags;

  const _NewsCard({
    Key? key,
    required this.width,
    required this.category,
    required this.title,
    required this.description,
    required this.date,
    required this.duration,
    required this.tags,
  }) : super(key: key);

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Container(
      width: width,
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: Colors.grey.shade300),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Chip(
            label: Text(category, style: theme.textTheme.bodySmall),
            backgroundColor: Colors.grey.shade100,
          ),
          const SizedBox(height: 8),
          Text(title, style: theme.textTheme.titleSmall),
          const SizedBox(height: 8),
          Text(
            description,
            maxLines: 3,
            overflow: TextOverflow.ellipsis,
            style: theme.textTheme.bodyMedium,
          ),
          const Spacer(),
          Row(
            children: [
              const Icon(Icons.calendar_today, size: 14, color: Colors.grey),
              const SizedBox(width: 4),
              Text(date, style: theme.textTheme.bodySmall),
              const SizedBox(width: 16),
              const Icon(Icons.access_time, size: 14, color: Colors.grey),
              const SizedBox(width: 4),
              Text(duration, style: theme.textTheme.bodySmall),
            ],
          ),
          const SizedBox(height: 8),
          Wrap(
            spacing: 4,
            runSpacing: 4,
            children: tags
                .map(
                  (t) => Chip(
                label: Text(t, style: theme.textTheme.bodySmall),
                visualDensity: VisualDensity.compact,
              ),
            )
                .toList(),
          ),
          const Spacer(),
          Align(
            alignment: Alignment.centerRight,
            child: TextButton(
              onPressed: () {},
              child: const Text('Ler Mais'),
            ),
          ),
        ],
      ),
    );
  }
}




