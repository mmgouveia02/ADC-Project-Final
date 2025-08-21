class DetailedExecutionSheet {
  final int id;
  final String startingDate;
  final String finishingDate;
  final String lastActivityDate;
  final List<PolygonOperation> polygonsOperations;

  DetailedExecutionSheet({
    required this.id,
    required this.startingDate,
    required this.finishingDate,
    required this.lastActivityDate,
    required this.polygonsOperations,
  });

  factory DetailedExecutionSheet.fromJson(Map<String, dynamic> json) {
    return DetailedExecutionSheet(
      id: json['id'],
      startingDate: json['starting_date'],
      finishingDate: json['finishing_date'],
      lastActivityDate: json['last_activity_date'],
      polygonsOperations: (json['polygons_operations'] as List)
          .map((p) => PolygonOperation.fromJson(p))
          .toList(),
    );
  }
}

class PolygonOperation {
  final int polygonId;
  final List<OperationExecution> operations;

  PolygonOperation({required this.polygonId, required this.operations});

  factory PolygonOperation.fromJson(Map<String, dynamic> json) {
    return PolygonOperation(
      polygonId: json['polygon_id'],
      operations: (json['operations'] as List)
          .map((o) => OperationExecution.fromJson(o))
          .toList(),
    );
  }
}

class OperationExecution {
  final int operationId;
  final String status;
  final String? startingDate;
  final String? finishingDate;

  OperationExecution({
    required this.operationId,
    required this.status,
    this.startingDate,
    this.finishingDate,
  });

  factory OperationExecution.fromJson(Map<String, dynamic> json) {
    return OperationExecution(
      operationId: json['operation_id'],
      status: json['status'],
      startingDate: json['starting_date'],
      finishingDate: json['finishing_date'],
    );
  }
}