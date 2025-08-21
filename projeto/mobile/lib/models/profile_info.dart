class ProfileInfo {
  final String id;
  final String username;
  final String email;
  final String fullName;
  final String phone;
  final String phone2;
  final String address;
  final String postalCode;
  final String role;
  final String state;
  final String profile;
  final String profilePictureURL;
  final String nif;
  final String ccNumber;
  final String ccDateEmission;
  final String ccDateLimit;
  final String ccValidation;
  final String birthDate;
  final String partner;

  ProfileInfo({
    required this.id,
    required this.username,
    required this.email,
    required this.fullName,
    required this.phone,
    required this.phone2,
    required this.address,
    required this.postalCode,
    required this.role,
    required this.state,
    required this.profile,
    required this.profilePictureURL,
    required this.nif,
    required this.ccNumber,
    required this.ccDateEmission,
    required this.ccDateLimit,
    required this.ccValidation,
    required this.birthDate,
    required this.partner,
  });

  factory ProfileInfo.fromJson(Map<String, dynamic> j) => ProfileInfo(
    id: j['ID'] ?? '',
    username: j['UNAME'] ?? '',
    email: j['email'] ?? '',
    fullName: j['fullName'] ?? '',
    phone: j['PHONE1'] ?? '',
    phone2: j['PHONE2'] ?? '',
    address: j['END'] ?? '',
    postalCode: j['ENDCP'] ?? '',
    role: j['role'] ?? '',
    state: j['state'] ?? '',
    profile: j['profile'] ?? '',
    profilePictureURL: j['profilePictureURL'] ?? '',
    nif: j['nif'] ?? '',
    ccNumber: j['ccNumber'] ?? '',
    ccDateEmission: j['CCDE'] ?? '',
    ccDateLimit: j['CCLE'] ?? '',
    ccValidation: j['CCV'] ?? '',
    birthDate: j['DNASC'] ?? '',
    partner: j['partner'] ?? '',
  );
}
