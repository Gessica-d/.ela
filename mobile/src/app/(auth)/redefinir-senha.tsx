import { Link, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Botao, Campo, COR, MensagemDeErro } from '../../components/Formulario';
import { mensagemDeErro } from '../../services/api';
import { pedirCodigo, redefinirSenha } from '../../services/recuperacao';

export default function RedefinirSenha() {
  const router = useRouter();
  const { email: emailInicial } = useLocalSearchParams<{ email?: string }>();

  const [email, setEmail] = useState(emailInicial ?? '');
  const [codigo, setCodigo] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmar, setConfirmar] = useState('');
  const [erro, setErro] = useState('');
  const [aviso, setAviso] = useState('');
  const [carregando, setCarregando] = useState(false);
  const [reenviando, setReenviando] = useState(false);
  const [concluido, setConcluido] = useState(false);

  async function enviar() {
    setErro('');
    setAviso('');

    if (!email.includes('@')) {
      setErro('Informe o e-mail da sua conta.');
      return;
    }
    if (!/^\d{6}$/.test(codigo)) {
      setErro('O código tem 6 números.');
      return;
    }
    if (senha.length < 8) {
      setErro('A senha deve ter pelo menos 8 caracteres.');
      return;
    }
    if (senha !== confirmar) {
      setErro('As senhas não conferem.');
      return;
    }

    setCarregando(true);
    try {
      await redefinirSenha(email.trim(), codigo, senha);
      setConcluido(true);
    } catch (e) {
      setErro(mensagemDeErro(e));
    } finally {
      setCarregando(false);
    }
  }

  async function reenviar() {
    setErro('');
    setAviso('');

    if (!email.includes('@')) {
      setErro('Informe o e-mail para receber um novo código.');
      return;
    }

    setReenviando(true);
    try {
      setAviso(await pedirCodigo(email.trim()));
    } catch (e) {
      setErro(mensagemDeErro(e));
    } finally {
      setReenviando(false);
    }
  }

  if (concluido) {
    return (
      <SafeAreaView
        style={{ flex: 1, justifyContent: 'center', padding: 24, backgroundColor: COR.fundo }}
      >
        <Text style={{ fontSize: 28, fontWeight: '700', color: COR.verde, marginBottom: 8 }}>
          ✓ Senha alterada
        </Text>
        <Text style={{ fontSize: 15, lineHeight: 22, color: COR.suave, marginBottom: 24 }}>
          Entre com a sua nova senha.
        </Text>
        <Botao titulo="Ir para o login" onPress={() => router.replace('/login')} />
      </SafeAreaView>
    );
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
            Criar nova senha
          </Text>
          <Text style={{ fontSize: 15, lineHeight: 22, color: COR.suave, marginBottom: 24 }}>
            Digite o código de 6 números que enviamos por e-mail e escolha uma senha nova.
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
            rotulo="Código de 6 números"
            value={codigo}
            onChangeText={(texto) => setCodigo(texto.replace(/\D/g, ''))}
            placeholder="000000"
            keyboardType="number-pad"
            maxLength={6}
            textContentType="oneTimeCode"
          />
          <Campo
            rotulo="Nova senha (mínimo 8 caracteres)"
            value={senha}
            onChangeText={setSenha}
            placeholder="Crie uma senha"
            secureTextEntry
            autoCapitalize="none"
            textContentType="newPassword"
          />
          <Campo
            rotulo="Confirmar nova senha"
            value={confirmar}
            onChangeText={setConfirmar}
            placeholder="Repita a senha"
            secureTextEntry
            autoCapitalize="none"
            textContentType="newPassword"
          />

          <MensagemDeErro texto={erro} />
          {aviso ? (
            <Text style={{ color: COR.verde, fontSize: 14, marginBottom: 12 }}>{aviso}</Text>
          ) : null}

          <Botao titulo="Alterar senha" onPress={enviar} carregando={carregando} />

          <View style={{ marginTop: 16 }}>
            <Botao
              titulo="Enviar um novo código"
              onPress={reenviar}
              carregando={reenviando}
              secundario
            />
          </View>

          <View style={{ marginTop: 20, alignItems: 'center' }}>
            <Link href="/login" style={{ color: COR.suave }}>
              Voltar para o login
            </Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}