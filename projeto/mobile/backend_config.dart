const String _prodUrl = 'https://adc-projeto-463122.oa.r.appspot.com';

const String backendBase = String.fromEnvironment(
  'BACKEND_URL',
  defaultValue: _prodUrl,
);
