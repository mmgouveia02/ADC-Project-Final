import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../../utils/session_notifier.dart';
import 'partner_1_screen.dart';
import 'partner_2_screen.dart';

class PartnerPanelScreen extends StatelessWidget {
  const PartnerPanelScreen({super.key});


  @override
  Widget build(BuildContext context) {
    final session = context.watch<SessionNotifier>().session;
    final role = session?.role;


    return DefaultTabController(
      length: 2,
      child: Scaffold(
        appBar: AppBar(
          leading: Padding(
            padding: const EdgeInsets.only(left: 16),
            child: Image.asset('assets/images/logo.png', width: 32, height: 32),
          ),
          title: const Text('Watch Tower'),
          centerTitle: false,
          backgroundColor: Theme.of(context).scaffoldBackgroundColor,
          elevation: 0,
          bottom: const TabBar(
            tabs: [
              Tab(text: 'Pedidos de Aprovação'),
              Tab(text: 'Fichas de Execução'),
            ],
          ),
        ),
        body: const TabBarView(
          children: [
            Partner1Screen(),
            Partner2Screen(),

          ],
        ),
      ),
    );
  }
}
