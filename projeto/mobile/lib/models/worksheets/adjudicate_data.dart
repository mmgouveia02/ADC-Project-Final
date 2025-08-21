class AdjudicateData {
  final int reference;
  final String entityAccount;
  final String delegationDate;
  final String startDate;
  final String endDate;

  AdjudicateData({
    required this.reference,
    required this.entityAccount,
    required this.delegationDate,
    required this.startDate,
    required this.endDate,
  });

  Map<String, dynamic> toJson() {
    return {
      'reference': reference,
      'entityAccount': entityAccount,
      'delegationDate': delegationDate,
      'startDate': startDate,
      'endDate': endDate,
    };
  }
}
