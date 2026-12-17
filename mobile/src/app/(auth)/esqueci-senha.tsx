import { Link, useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Botao, Campo, COR, MensagemDeErro } from '../../components/Formulario';
import { mensagemDeErro } from '../../services/api';
import { pedirCodigo } from '../../services/recuperacao';

export default function EsqueciSenha() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);

  async function enviar() {
    setErro('');
    const emailLimpo = email.trim();
    if (!emailLimpo.includes('@')) {
      setErro('Informe um e-mail válido.');
      return;
    }

    setCarregando(true);
    try {
      await pedirCodigo(emailLimpo);
      router.push({ pathname: '/redefinir-senha', params: { email: emailLimpo } });
    } catch (e) {
      setErro(mensagemDeErro(e));
    } finally {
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
          <Text style={{ fontSize: 28, fontWeight: '700', color: COR.texto, marginBottom: 6 }}>
            Esqueceu a senha?
          </Text>
          <Text style={{ fontSize: 15, lineHeight: 22, color: COR.suave, marginBottom: 24 }}>
            Informe o e-mail da sua conta. Vamos enviar um código de 6 números, válido por 15
            minutos.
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

          <MensagemDeErro texto={erro} />
          <Botao titulo="Enviar código" onPress={enviar} carregando={carregando} />

          <View style={{ marginTop: 20, alignItems: 'center', gap: 12 }}>
            <Link
              href={{ pathname: '/redefinir-senha', params: { email: email.trim() } }}
              style={{ color: COR.verde, fontWeight: '700' }}
            >
              Já tenho um código
            </Link>
            <Link href="/login" style={{ color: COR.suave }}>
              Voltar para o login
            </Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}