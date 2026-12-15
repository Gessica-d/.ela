import { Link } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Botao, Campo, COR, MensagemDeErro } from '../../components/Formulario';
import { useAuth } from '../../contexts/AuthContext';
import { mensagemDeErro } from '../../services/api';

export default function Cadastro() {
  const { cadastrar } = useAuth();
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmar, setConfirmar] = useState('');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);

  async function enviar() {
    setErro('');

    if (nome.trim().length < 2) {
      setErro('Informe seu nome.');
      return;
    }
    if (!email.includes('@')) {
      setErro('Informe um e-mail válido.');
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
      await cadastrar(nome.trim(), email.trim(), senha);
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
          <Text style={{ fontSize: 28, fontWeight: '700', color: COR.texto, marginBottom: 6 }}>
            Criar conta
          </Text>
          <Text style={{ fontSize: 15, color: COR.suave, marginBottom: 24 }}>
            Preencha os dados para começar a usar o ELA.
          </Text>

          <Campo
            rotulo="Nome"
            value={nome}
            onChangeText={setNome}
            placeholder="Seu nome"
            autoCapitalize="words"
            textContentType="name"
          />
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
            rotulo="Senha (mínimo 8 caracteres)"
            value={senha}
            onChangeText={setSenha}
            placeholder="Crie uma senha"
            secureTextEntry
            autoCapitalize="none"
            textContentType="newPassword"
          />
          <Campo
            rotulo="Confirmar senha"
            value={confirmar}
            onChangeText={setConfirmar}
            placeholder="Repita a senha"
            secureTextEntry
            autoCapitalize="none"
            textContentType="newPassword"
          />

          <MensagemDeErro texto={erro} />
          <Botao titulo="Criar conta" onPress={enviar} carregando={carregando} />

          <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: 20 }}>
            <Text style={{ color: COR.suave }}>Já tem conta? </Text>
            <Link href="/login" style={{ color: COR.verde, fontWeight: '700' }}>
              Entrar
            </Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}