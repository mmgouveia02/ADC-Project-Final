import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:google_maps_flutter/google_maps_flutter.dart';
import 'package:flutter/gestures.dart';
import '../../utils/session_notifier.dart';
import '../../services/worksheet_service.dart';
import '../../models/worksheets/worksheet_summary.dart';
import 'dart:math';

class Db2Screen extends StatefulWidget {
  const Db2Screen({Key? key}) : super(key: key);

  @override
  State<Db2Screen> createState() => _Db2ScreenState();
}

class _Db2ScreenState extends State<Db2Screen> {
  late GoogleMapController _mapController;
  late WorksheetService _wsService;
  List<WorksheetSummary> _worksheets = [];
  Map<int, Color> _worksheetColors = {};

  MapType _currentMapType = MapType.normal;
  final List<bool> _toggleSelections = [true, false];
  double _currentZoom = 12;
  final double _minZoom = 5;
  final double _maxZoom = 18;
  Set<Polygon> _polygons = {};

  @override
  void initState() {
    super.initState();
    final token = context.read<SessionNotifier>().session!.token;
    _wsService = WorksheetService(token: token);
    _loadWorksheets();
  }

  Future<void> _loadWorksheets() async {
    final resp = await _wsService.searchDetWorksheets();
    if (resp.success && resp.data != null) {
      setState(() {
        _worksheets = resp.data!;
        _assignColors();
      });
      _buildPolygons();
    } else {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Erro ao carregar fichas: ${resp.error}')),
      );
    }
  }

  void _assignColors() {
    final rand = Random();
    for (var ws in _worksheets) {
      _worksheetColors[ws.id] = Color.fromARGB(255, rand.nextInt(200), rand.nextInt(200), rand.nextInt(200));
    }
  }

  void _onMapCreated(GoogleMapController controller) {
    _mapController = controller;
  }

  void _onTogglePressed(int index) {
    setState(() {
      _toggleSelections[0] = index == 0;
      _toggleSelections[1] = index == 1;
      _currentMapType = index == 0 ? MapType.normal : MapType.satellite;
    });
  }

  void _zoomIn() {
    _currentZoom = (_currentZoom + 1).clamp(_minZoom, _maxZoom);
    _mapController.animateCamera(CameraUpdate.zoomTo(_currentZoom));
  }

  void _zoomOut() {
    _currentZoom = (_currentZoom - 1).clamp(_minZoom, _maxZoom);
    _mapController.animateCamera(CameraUpdate.zoomTo(_currentZoom));
  }

  void _openWorksheetDetails(WorksheetSummary sheet) {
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

  void _buildPolygons() {
    final Set<Polygon> polygons = {};
    for (var sheet in _worksheets) {
      if (sheet.features == null) continue;
      final color = _worksheetColors[sheet.id] ?? Colors.green;
      for (var feature in sheet.features!) {
        if (feature.geometry.type != 'Polygon') continue;
        final ring = feature.geometry.coordinates[0];
        final points = ring.map((pt) => LatLng(pt[1], pt[0])).toList();
        final polyId = '${sheet.id}-${feature.properties['polygon_id']}';
        polygons.add(
          Polygon(
            polygonId: PolygonId(polyId),
            points: points,
            strokeWidth: 2,
            strokeColor: color,
            fillColor: color.withOpacity(0.3),
            consumeTapEvents: true,
            onTap: () => _openWorksheetDetails(sheet),
          ),
        );
      }
    }
    setState(() => _polygons = polygons);
    _fitToBounds();
  }

  Future<void> _fitToBounds() async {
    if (_polygons.isEmpty) return;
    final allPoints = _polygons.expand((p) => p.points).toList();
    if (allPoints.isEmpty) return;

    double minLat = allPoints.first.latitude;
    double maxLat = allPoints.first.latitude;
    double minLng = allPoints.first.longitude;
    double maxLng = allPoints.first.longitude;

    for (var pt in allPoints) {
      if (pt.latitude < minLat) minLat = pt.latitude;
      if (pt.latitude > maxLat) maxLat = pt.latitude;
      if (pt.longitude < minLng) minLng = pt.longitude;
      if (pt.longitude > maxLng) maxLng = pt.longitude;
    }

    final bounds = LatLngBounds(
      southwest: LatLng(minLat, minLng),
      northeast: LatLng(maxLat, maxLng),
    );

    await _mapController.animateCamera(
      CameraUpdate.newLatLngBounds(bounds, 50),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.all(12),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text('Vista do Mapa', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
          SizedBox(height: 4),
          Text('Mapa interativo', style: TextStyle(fontSize: 12, color: Colors.grey[700])),
          SizedBox(height: 12),
          ToggleButtons(
            isSelected: _toggleSelections,
            borderRadius: BorderRadius.circular(4),
            selectedColor: Colors.white,
            fillColor: Colors.green[700],
            color: Colors.black87,
            constraints: BoxConstraints(minWidth: 60, minHeight: 28),
            textStyle: TextStyle(fontSize: 12),
            onPressed: _onTogglePressed,
            children: [Text('Mapa'), Text('Satélite')],
          ),
          SizedBox(height: 12),
          SizedBox(
            height: 400,
            child: Stack(
              children: [
                GoogleMap(
                  onMapCreated: _onMapCreated,
                  mapType: _currentMapType,
                  initialCameraPosition: CameraPosition(target: LatLng(39.5, -8.0), zoom: _currentZoom),
                  polygons: _polygons,
                  myLocationButtonEnabled: false,
                  zoomControlsEnabled: false,
                  gestureRecognizers: {
                    Factory<OneSequenceGestureRecognizer>(() => EagerGestureRecognizer()),
                  },
                ),
                Positioned(
                  top: 12,
                  right: 12,
                  child: _MapIconButton(
                    icon: Icons.fullscreen,
                    onPressed: _fitToBounds,
                  ),
                ),
                Positioned(
                  bottom: 12,
                  right: 12,
                  child: Column(
                    children: [
                      _MapIconButton(icon: Icons.add, onPressed: _zoomIn),
                      SizedBox(height: 8),
                      _MapIconButton(icon: Icons.remove, onPressed: _zoomOut),
                    ],
                  ),
                ),
              ],
            ),
          ),
          SizedBox(height: 12),
          Wrap(
            spacing: 16,
            runSpacing: 8,
            children: _worksheetColors.entries.map((entry) => Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                Container(width: 12, height: 12, color: entry.value, margin: EdgeInsets.only(right: 6)),
                Text('ID: ${entry.key}', style: TextStyle(fontSize: 12)),
              ],
            )).toList(),
          ),
          SizedBox(height: 12),
          Row(
            children: const [
              Icon(Icons.info_outline, size: 16, color: Colors.grey),
              SizedBox(width: 6),
              Text(
                'Clique em qualquer polígono para ver detalhes da ficha',
                style: TextStyle(fontSize: 12, color: Colors.black54),
              ),
            ],
          ),
          SizedBox(height: 4),
          Row(
            children: const [
              Icon(Icons.check_box, size: 16, color: Colors.green),
              SizedBox(width: 6),
              Text(
                'Mapa inicializado com sucesso.',
                style: TextStyle(fontSize: 12, color: Colors.green),
              ),
            ],
          ),
        ],
      ),
    );
  }
}

class _MapIconButton extends StatelessWidget {
  final IconData icon;
  final VoidCallback onPressed;

  const _MapIconButton({required this.icon, required this.onPressed});

  @override
  Widget build(BuildContext context) {
    return Material(
      color: Colors.white,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(4)),
      elevation: 2,
      child: InkWell(
        onTap: onPressed,
        borderRadius: BorderRadius.circular(4),
        child: Container(
          width: 36,
          height: 36,
          alignment: Alignment.center,
          child: Icon(icon, size: 20, color: Colors.black87),
        ),
      ),
    );
  }
}