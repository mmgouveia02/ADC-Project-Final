import 'package:mobile/models/worksheets/worksheet_import.dart';

class WorksheetSummary {
  final int id;
  final List<String> aigp;
  final String startingDate;
  final String finishingDate;
  final String issueDate;
  final int serviceProviderId;
  final int issuingUserId;
  final String posaCode;
  final String posaDescription;
  final String pospCode;
  final String pospDescription;
  final List<Operation> operations;
  final List<Feature>? features;

  WorksheetSummary({
    required this.id,
    required this.aigp,
    required this.startingDate,
    required this.finishingDate,
    required this.issueDate,
    required this.serviceProviderId,
    required this.issuingUserId,
    required this.posaCode,
    required this.posaDescription,
    required this.pospCode,
    required this.pospDescription,
    required this.operations,
    this.features,
  });

  factory WorksheetSummary.fromJson(Map<String, dynamic> json) {
    return WorksheetSummary(
      id: json['id'] as int,
      aigp: List<String>.from(json['aigp'] as List<dynamic>),
      startingDate: json['starting_date'] as String,
      finishingDate: json['finishing_date'] as String,
      issueDate: json['issue_date'] as String,
      serviceProviderId: json['service_provider_id'] as int,
      issuingUserId: json['issuing_user_id'] as int,
      posaCode: json['posa_code'] as String,
      posaDescription: json['posa_description'] as String,
      pospCode: json['posp_code'] as String,
      pospDescription: json['posp_description'] as String,
      operations: (json['operations'] as List<dynamic>?)
          ?.map((e) => Operation.fromJson(e as Map<String, dynamic>))
          .toList() ??
          <Operation>[],
      features: json['features'] != null
          ? (json['features'] as List)
          .map((f) => Feature.fromJson(f as Map<String, dynamic>))
          .toList()
          : null,
    );
  }
}