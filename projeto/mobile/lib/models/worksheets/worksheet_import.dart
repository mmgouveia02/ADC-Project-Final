// lib/models/worksheets/worksheet_import.dart

import 'dart:convert';

class WorksheetData {
  final String type;
  final CRS crs;
  final List<Feature> features;
  final WorksheetMetadata metadata;

  WorksheetData({
    required this.type,
    required this.crs,
    required this.features,
    required this.metadata,
  });

  factory WorksheetData.fromJson(Map<String, dynamic> json) {
    return WorksheetData(
      type: json['type'] as String,
      crs: CRS.fromJson(json['crs'] as Map<String, dynamic>),
      features: (json['features'] as List)
          .map((f) => Feature.fromJson(f as Map<String, dynamic>))
          .toList(),
      metadata:
      WorksheetMetadata.fromJson(json['metadata'] as Map<String, dynamic>),
    );
  }

  Map<String, dynamic> toJson() => {
    'type': type,
    'crs': crs.toJson(),
    'features': features.map((f) => f.toJson()).toList(),
    'metadata': metadata.toJson(),
  };

  static WorksheetData fromJsonString(String s) =>
      WorksheetData.fromJson(jsonDecode(s) as Map<String, dynamic>);
}

class CRS {
  final String type;
  final Map<String, dynamic> properties;

  CRS({
    required this.type,
    required this.properties,
  });

  factory CRS.fromJson(Map<String, dynamic> json) {
    return CRS(
      type: json['type'] as String,
      properties: Map<String, dynamic>.from(json['properties'] as Map),
    );
  }

  Map<String, dynamic> toJson() => {
    'type': type,
    'properties': properties,
  };
}

class Feature {
  final String type;
  final Map<String, dynamic> properties;
  final Geometry geometry;

  Feature({
    required this.type,
    required this.properties,
    required this.geometry,
  });

  factory Feature.fromJson(Map<String, dynamic> json) {
    return Feature(
      type: json['type'] as String,
      properties: Map<String, dynamic>.from(json['properties'] as Map),
      geometry: Geometry.fromJson(json['geometry'] as Map<String, dynamic>),
    );
  }

  Map<String, dynamic> toJson() => {
    'type': type,
    'properties': properties,
    'geometry': geometry.toJson(),
  };
}

class Geometry {
  final String type;
  final List<List<List<double>>> coordinates;

  Geometry({
    required this.type,
    required this.coordinates,
  });

  factory Geometry.fromJson(Map<String, dynamic> json) {
    return Geometry(
      type: json['type'] as String,
      coordinates: (json['coordinates'] as List)
          .map((ring) => (ring as List)
          .map((point) => (point as List)
          .map((coord) => (coord as num).toDouble())
          .toList())
          .toList())
          .toList(),
    );
  }

  Map<String, dynamic> toJson() => {
    'type': type,
    'coordinates': coordinates,
  };
}

class WorksheetMetadata {
  final int id;
  final String startingDate;
  final String finishingDate;
  final String issueDate;
  final int serviceProviderId;
  final String awardDate;
  final int issuingUserId;
  final List<String> aigp;
  final String posaCode;
  final String posaDescription;
  final String pospCode;
  final String pospDescription;
  final List<Operation> operations;

  WorksheetMetadata({
    required this.id,
    required this.startingDate,
    required this.finishingDate,
    required this.issueDate,
    required this.serviceProviderId,
    required this.awardDate,
    required this.issuingUserId,
    required this.aigp,
    required this.posaCode,
    required this.posaDescription,
    required this.pospCode,
    required this.pospDescription,
    required this.operations,
  });

  factory WorksheetMetadata.fromJson(Map<String, dynamic> json) {
    return WorksheetMetadata(
      id: json['id'] as int,
      startingDate: json['starting_date'] as String,
      finishingDate: json['finishing_date'] as String,
      issueDate: json['issue_date'] as String,
      serviceProviderId: json['service_provider_id'] as int,
      awardDate: json['award_date'] as String,
      issuingUserId: json['issuing_user_id'] as int,
      aigp: List<String>.from(json['aigp'] as List),
      posaCode: json['posa_code'] as String,
      posaDescription: json['posa_description'] as String,
      pospCode: json['posp_code'] as String,
      pospDescription: json['posp_description'] as String,
      operations: (json['operations'] as List)
          .map((o) => Operation.fromJson(o as Map<String, dynamic>))
          .toList(),
    );
  }

  Map<String, dynamic> toJson() => {
    'id': id,
    'starting_date': startingDate,
    'finishing_date': finishingDate,
    'issue_date': issueDate,
    'service_provider_id': serviceProviderId,
    'award_date': awardDate,
    'issuing_user_id': issuingUserId,
    'aigp': aigp,
    'posa_code': posaCode,
    'posa_description': posaDescription,
    'posp_code': pospCode,
    'posp_description': pospDescription,
    'operations': operations.map((o) => o.toJson()).toList(),
  };
}

class Operation {
  final String operationCode;
  final String operationDescription;
  final double areaHa;

  Operation({
    required this.operationCode,
    required this.operationDescription,
    required this.areaHa,
  });

  factory Operation.fromJson(Map<String, dynamic> json) {
    return Operation(
      operationCode: json['operation_code'] as String,
      operationDescription: json['operation_description'] as String,
      areaHa: (json['area_ha'] as num).toDouble(),
    );
  }

  Map<String, dynamic> toJson() => {
    'operation_code': operationCode,
    'operation_description': operationDescription,
    'area_ha': areaHa,
  };
}
