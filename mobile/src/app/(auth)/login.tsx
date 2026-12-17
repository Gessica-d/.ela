import { Link } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Botao, Campo, COR, MensagemDeErro } from '../../components/Formulario';
import { useAuth } from '../../contexts/AuthContext';
import { mensagemDeErro } from '../../services/api';

export default function Login() {
  const { entrar } = useAuth();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);

  async function enviar() {
    setErro('');
    if (!email.trim() || !senha) {
      setErro('Informe e-mail e senha.');
      return;
    }

    setCarregando(true);
    try {
      await entrar(email.trim(), senha);
    } catch (e) {
      setErro(mensagemDeErro(e));
      setCarregando(false);
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COR.fundo }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 24 }}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={{ fontSize: 32, fontWeight: '700', color: COR.verde }}>ELA</Text>
          <Text style={{ fontSize: 15, color: COR.suave, marginBottom: 28 }}>
            Escolha de Alimentos Inteligente
          </Text>

          <Campo
            rotulo="E-mail"
            value={email}
            onChangeText={setEmail}
            placeholder="voce@email.com"
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            textContentType="emailAddress"
          />
          <Campo
            rotulo="Senha"
            value={senha}
            onChangeText={setSenha}
            placeholder="Sua senha"
            secureTextEntry
            autoCapitalize="none"
            textContentType="password"
          />

          <View style={{ alignItems: 'flex-end', marginBottom: 14 }}>
            <Link href="/esqueci-senha" style={{ color: COR.verde, fontWeight: '600', fontSize: 14 }}>
              Esqueci minha senha
            </Link>
          </View>

          <MensagemDeErro texto={erro} />
          <Botao titulo="Entrar" onPress={enviar} carregando={carregando} />

          <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: 20 }}>
            <Text style={{ color: COR.suave }}>Ainda não tem conta? </Text>
            <Link href="/cadastro" style={{ color: COR.verde, fontWeight: '700' }}>
              Cadastre-se
            </Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}