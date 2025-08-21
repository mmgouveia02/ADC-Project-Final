class Session {
  final String token;
  final String username;
  final String role;

  Session({
    required this.token,
    required this.username,
    required this.role,
  });

  factory Session.fromJson(Map<String, dynamic> json) => Session(
    token: json['token'] as String,
    username: json['username'] as String,
    role: json['role'] as String,
  );

  Map<String, dynamic> toJson() => {
    'token': token,
    'username': username,
    'role': role,
  };
}
