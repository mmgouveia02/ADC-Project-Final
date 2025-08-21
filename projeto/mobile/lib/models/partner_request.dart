class PartnerRequest {
  final String username;
  final String partnerName;
  final String socialPurpose;
  final String address;
  final String nif;
  final String email;
  final String email2;
  final String phone1;
  final String phone2;
  final String website;
  final String representativeName;

  PartnerRequest({
    required this.username,
    required this.partnerName,
    required this.socialPurpose,
    required this.address,
    required this.nif,
    required this.email,
    required this.email2,
    required this.phone1,
    required this.phone2,
    required this.website,
    required this.representativeName,
  });

  factory PartnerRequest.fromJson(Map<String, dynamic> json) {
    return PartnerRequest(
      username: json['username'] ?? '',
      partnerName: json['partnerName'] ?? '',
      socialPurpose: json['socialPurpose'] ?? '',
      address: json['address'] ?? '',
      nif: json['NIF'] ?? '',
      email: json['EMAIL'] ?? '',
      email2: json['EMAIL2'] ?? '',
      phone1: json['PHONE1'] ?? '',
      phone2: json['PHONE2'] ?? '',
      website: json['website'] ?? '',
      representativeName: json['representativeName'] ?? '',
    );
  }
}
