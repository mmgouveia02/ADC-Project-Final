import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:mobile/screens/settings/settings_screen.dart';
import '../../utils/session_notifier.dart';
import '../../services/worksheet_service.dart';
import '../../models/worksheets/worksheet_summary.dart';
import '../../models/worksheets/detailed_execution_sheet.dart';
import 'package:mobile/screens/home/home_3_screen.dart';

class HomeScreen extends StatefulWidget {
  const HomeScreen({Key? key}) : super(key: key);
  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _RecentWs {
  final int id;
  final String posa;
  final String aigp;
  final double area;
  const _RecentWs({required this.id, required this.posa, required this.aigp, required this.area});
}

class _HomeScreenState extends State<HomeScreen> {
  static const _green  = Color(0xFF00A25B);
  static const _purple = Color(0xFF6A46FF);
  static const _orange = Color(0xFFFF7E29);
  static const _blue   = Color(0xFF1E7AFE);
  late WorksheetService _wsService;
  int?    _totalWorks;
  int?    _activeOps;
  double? _totalArea;
  bool    _loadingMetrics = true;
  final List<_RecentWs> _recent = [];

  @override
  void initState() {
    super.initState();
    final token = context.read<SessionNotifier>().session!.token;
    _wsService = WorksheetService(token: token);
    _loadMetrics();
  }

  Future<void> _loadMetrics() async {
    final genResp = await _wsService.searchGenWorksheets();
    final detResp = await _wsService.searchDetWorksheets();
    final totalWorks = (genResp.success && genResp.data != null) ? genResp.data!.length : 0;
    var areaSum = 0.0;
    if (detResp.success && detResp.data != null) {
      for (final wsDet in detResp.data!) {
        wsDet.operations?.forEach((op) => areaSum += op.areaHa);
      }
    }
    var countOngoing = 0;
    if (genResp.success && genResp.data != null) {
      for (final summary in genResp.data!) {
        final exec = await _wsService.getExecutionSheet(summary.id);
        exec.data?.polygonsOperations.forEach((poly) {
          countOngoing += poly.operations.where((op) => op.status.toLowerCase() == 'ongoing').length;
        });
      }
    }
    _recent.clear();
    if (genResp.success && genResp.data != null && detResp.success && detResp.data != null) {
      final sorted = [...genResp.data!]..sort((a,b)=> b.issueDate.compareTo(a.issueDate));
      for (final summary in sorted.take(3)) {
        final det = detResp.data!.firstWhere((d)=> d.id==summary.id);
        var area = det.operations?.fold(0.0, (sum,op)=> sum+op.areaHa) ?? 0.0;
        _recent.add(_RecentWs(id: summary.id, posa: summary.posaCode, aigp: summary.aigp.firstOrNull ?? '—', area: area));
      }
    }
    setState(() {
      _totalWorks     = totalWorks;
      _totalArea      = areaSum;
      _activeOps      = countOngoing;
      _loadingMetrics = false;
    });
  }

  @override
  Widget build(BuildContext context) {
    final theme    = Theme.of(context);
    final username = context.watch<SessionNotifier>().session?.username ?? 'user';
    return Scaffold(
      appBar: AppBar(
        leading: Padding(padding: const EdgeInsets.only(left:16), child: Image.asset('assets/images/logo.png', width:32, height:32)),
        title: const Text('Watch Tower'),
        backgroundColor: theme.scaffoldBackgroundColor,
        elevation: 0,
        actions: [
          IconButton(icon: const Icon(Icons.menu), onPressed: () {
            Navigator.push(context, MaterialPageRoute(builder: (_) => const SettingsScreen()));
          }),
        ],
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Container(
            width: double.infinity,
            padding: const EdgeInsets.all(20),
            decoration: BoxDecoration(
              gradient: const LinearGradient(colors: [_green,_blue], begin: Alignment.centerLeft, end: Alignment.centerRight),
              borderRadius: BorderRadius.circular(16),
            ),
            child: Text('Bem‑vindo de volta, $username!', style: theme.textTheme.titleLarge!.copyWith(color:Colors.white)),
          ),
          const SizedBox(height:20),
          GridView(
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                crossAxisCount:2, mainAxisExtent:110, crossAxisSpacing:12, mainAxisSpacing:12
            ),
            children: [
              _MetricCard(icon:Icons.description_outlined,label:'Total de fichas',value:_loadingMetrics?'…':(_totalWorks?.toString()??'0'),color:_green),
              _MetricCard(icon:Icons.show_chart,label:'Projetos Ativos',value:_loadingMetrics?'…':(_activeOps?.toString()??'0'),color:_purple),
              _MetricCard(icon:Icons.pin_drop_outlined,label:'Área Monitorizada (ha)',value:_loadingMetrics?'…':(_totalArea!=null?_totalArea!.toStringAsFixed(2):'0.00'),color:_blue),
              _MetricCard(icon:Icons.trending_up,label:'Redução de Risco',value:_loadingMetrics?'…':'34%',color:_orange),
            ],
          ),
          const SizedBox(height:24),
          // … inside your HomeScreen build, replace the Row(...) with this:

          Row(
            children: [
              Expanded(
                child: ElevatedButton(
                  onPressed: () => Navigator.pushNamed(context, '/home_1_screen'),
                  style: ElevatedButton.styleFrom(
                    backgroundColor: _green.withOpacity(.12),
                    minimumSize: const Size.fromHeight(60), // fixed height
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                    elevation: 0,
                  ),
                  child: const Text(
                    'Projetos Finalizados',
                    textAlign: TextAlign.center,
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis,
                  ),
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: ElevatedButton(
                  onPressed: () => Navigator.pushNamed(context, '/home_2_screen'),
                  style: ElevatedButton.styleFrom(
                    backgroundColor: _blue.withOpacity(.12),
                    minimumSize: const Size.fromHeight(60),
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                    elevation: 0,
                  ),
                  child: const Text(
                    'Projetos em Desenvolvimento',
                    textAlign: TextAlign.center,
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis,
                  ),
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: ElevatedButton(
                  onPressed: () => Navigator.pushNamed(context, '/home_3_screen'),
                  style: ElevatedButton.styleFrom(
                    backgroundColor: _purple.withOpacity(.12),
                    minimumSize: const Size.fromHeight(60),
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                    elevation: 0,
                  ),
                  child: const Text(
                    'Notícias',
                    textAlign: TextAlign.center,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                  ),
                ),
              ),
            ],
          ),

          const SizedBox(height:24),
          Text('Mapa de Monitorização',style:theme.textTheme.titleMedium),
          Container(
            height:200,margin:const EdgeInsets.only(top:8),
            decoration:BoxDecoration(color:Colors.grey.shade200,borderRadius:BorderRadius.circular(12)),
            alignment:Alignment.center,
            child:const Text('Map placeholder'),
          ),
          const SizedBox(height:24),
          Text('Fichas Recentes',style:theme.textTheme.titleMedium),
          const SizedBox(height:8),
          for(var ws in _recent)
            FutureBuilder<DetailedExecutionSheet>(
              future:_wsService.getExecutionSheet(ws.id).then((r)=>r.data!),
              builder:(c,s){if(!s.hasData) return const SizedBox(height:80,child:Center(child:CircularProgressIndicator(strokeWidth:2)));
              final sheet=s.data!;
              final estado= sheet.polygonsOperations.expand((p)=>p.operations).every((op)=>op.status.toLowerCase()=='completed')?'Completed'
                  : sheet.polygonsOperations.expand((p)=>p.operations).any((op)=>op.status.toLowerCase()=='ongoing')?'Ongoing':'Unassigned';
              final color = estado=='Completed'?_green:estado=='Ongoing'?_blue:Colors.grey;
              return Padding(
                padding: const EdgeInsets.only(bottom:8),
                child: InkWell(
                  onTap:(){},
                  borderRadius:BorderRadius.circular(12),
                  child:Container(
                    padding:const EdgeInsets.symmetric(vertical:16,horizontal:16),
                    decoration:BoxDecoration(
                        color:Colors.grey.shade50,
                        borderRadius:BorderRadius.circular(12),
                        boxShadow:[BoxShadow(color:Colors.black.withOpacity(0.03),blurRadius:4,offset:const Offset(0,2))]
                    ),
                    child:Row(children:[
                      Expanded(child:Column(
                        crossAxisAlignment:CrossAxisAlignment.start,
                        children:[
                          Text('Ficha ${ws.id} – ${ws.posa}',style:TextStyle(color:_green,fontWeight:FontWeight.bold)),
                          const SizedBox(height:4),
                          Text('${ws.aigp} – ${ws.area.toStringAsFixed(2)} ha',style:const TextStyle(fontSize:12,color:Colors.black54)),
                        ],
                      )),
                      Container(
                        padding:const EdgeInsets.symmetric(vertical:4,horizontal:8),
                        decoration:BoxDecoration(color:color.withOpacity(0.1),borderRadius:BorderRadius.circular(8)),
                        child:Text(estado,style:TextStyle(color:color,fontSize:12,fontWeight:FontWeight.bold)),
                      ),
                    ]),
                  ),
                ),
              );
              },
            ),
          const SizedBox(height:24),
          Text('Status do Sistema',style:theme.textTheme.titleMedium),
          const SizedBox(height:8),
          const _StatusTile(label:'Último Alerta',value:'2 dias atrás'),
          const _StatusTile(label:'Projetos Concluídos',value:'89'),
          const _StatusTile(label:'Eficiência',value:'94%'),
        ]),
      ),
    );
  }
}

class _MetricCard extends StatelessWidget {
  final IconData icon;
  final String label;
  final String value;
  final Color color;
  const _MetricCard({required this.icon,required this.label,required this.value,required this.color});
  @override
  Widget build(BuildContext c)=>Container(
    padding:const EdgeInsets.all(16),
    decoration:BoxDecoration(borderRadius:BorderRadius.circular(12),border:Border.all(color:color,width:1)),
    child:Column(crossAxisAlignment:CrossAxisAlignment.start,children:[
      Icon(icon,color:color),
      const Spacer(),
      Text(value,style:Theme.of(c).textTheme.headlineSmall!.copyWith(color:color)),
      const SizedBox(height:4),
      Text(label,style:Theme.of(c).textTheme.labelMedium),
    ]),
  );
}

class _StatusTile extends StatelessWidget {
  final String label;
  final String value;
  const _StatusTile({required this.label,required this.value});
  static const _green=Color(0xFF00A25B);
  @override
  Widget build(BuildContext c)=>Padding(
    padding:const EdgeInsets.symmetric(vertical:4),
    child:Row(children:[
      Expanded(child:Text(label)),
      Text(value,style:const TextStyle(fontWeight:FontWeight.w600,color:_green)),
    ]),
  );
}

extension FirstOrNull<E> on List<E> {
  E? get firstOrNull => isEmpty ? null : first;
}
