// lib/screens/login_screen.dart
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../utils/session_notifier.dart';
import 'home/home_screen.dart';
import 'welcome_screen.dart';

class LoginScreen extends StatefulWidget {
  const LoginScreen({super.key});
  @override State<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends State<LoginScreen> {
  final _userCtrl = TextEditingController();
  final _passCtrl = TextEditingController();
  bool _obscure = true;
  String? _error;

  Future<void> _submit() async {
    final u = _userCtrl.text.trim();
    final p = _passCtrl.text;
    if (u.isEmpty || p.isEmpty) {
      setState(() => _error = 'Preencha todos os campos.');
      return;
    }
    final err = await context.read<SessionNotifier>().login(u, p);
    if (err != null) {
      setState(() => _error = err);
    } else {
      Navigator.pushReplacement(
        context,
        MaterialPageRoute(builder: (_) => const HomeScreen()),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFFF9FEFB),
      body: SafeArea(
        child: Stack(children: [
          Column(children: [
            const Spacer(flex:2),
            Padding(
              padding: const EdgeInsets.symmetric(horizontal:32),
              child: SingleChildScrollView(
                child: Column(
                  children:[
                    Image.asset('assets/images/logo.png', width:120),
                    const SizedBox(height:30),
                    const Text("Sign In", style:TextStyle(fontSize:22,fontWeight:FontWeight.bold,color:Colors.green)),
                    const SizedBox(height:8),
                    const Text(
                      "Enter your credentials to access your account",
                      style:TextStyle(color:Colors.black54),
                      textAlign:TextAlign.center,
                    ),
                    const SizedBox(height:32),
                    TextField(
                      controller:_userCtrl,
                      decoration:InputDecoration(
                        prefixIcon:const Icon(Icons.person),
                        hintText:'Username',
                        border:OutlineInputBorder(borderRadius:BorderRadius.circular(8)),
                      ),
                    ),
                    const SizedBox(height:16),
                    TextField(
                      controller:_passCtrl,
                      obscureText:_obscure,
                      decoration:InputDecoration(
                        prefixIcon:const Icon(Icons.lock),
                        hintText:'Password',
                        border:OutlineInputBorder(borderRadius:BorderRadius.circular(8)),
                        suffixIcon:IconButton(
                          icon:Icon(_obscure?Icons.visibility_off:Icons.visibility),
                          onPressed:()=>setState(()=>_obscure=!_obscure),
                        ),
                      ),
                    ),
                    const SizedBox(height:12),
                    if(_error!=null)Text(_error!,style:const TextStyle(color:Colors.red)),
                    const SizedBox(height:16),
                    SizedBox(
                      width:double.infinity,
                      child:ElevatedButton.icon(
                        onPressed:_submit,
                        icon:const Icon(Icons.login),
                        label:const Text("Sign In"),
                        style:ElevatedButton.styleFrom(
                          backgroundColor:Colors.green,
                          padding:const EdgeInsets.symmetric(vertical:16),
                          shape:RoundedRectangleBorder(borderRadius:BorderRadius.circular(25)),
                        ),
                      ),
                    ),
                    const SizedBox(height:24),
                    const Text(
                      "By joining, you agree to help protect Portugal's forests.",
                      style:TextStyle(color:Colors.black54),
                      textAlign:TextAlign.center,
                    ),
                  ],
                ),
              ),
            ),
            const Spacer(flex:3),
          ]),
          Positioned(
            left:16, bottom:16,
            child: TextButton(
              onPressed:(){
                Navigator.pushReplacement(
                  context,
                  MaterialPageRoute(builder:(_)=>const WelcomeScreen()),
                );
              },
              child:const Text("< Back",style:TextStyle(color:Colors.green)),
            ),
          ),
        ]),
      ),
    );
  }
}
