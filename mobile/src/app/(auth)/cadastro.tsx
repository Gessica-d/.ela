import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Image, Pressable, ScrollView, Text, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../contexts/AuthContext';
import { cores } from '../../theme';

export default function Cadastro() {
  const { cadastrar } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [nome, setNome] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);

  async function aoCriar() {
    setErro('');
    setCarregando(true);
    try {
      await cadastrar(email, nome, senha);
    } catch (e) {
      setErro((e as Error).message);
    } finally {
      setCarregando(false);
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: cores.fundo }}>
      <Pressable
        onPress={() => router.back()}
        style={{ flexDirection: 'row', alignItems: 'center', gap: 8, padding: 16 }}
      >
        <Ionicons name="arrow-back" size={22} />
        <Text>Voltar</Text>
      </Pressable>

      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 32, gap: 14 }}>
        <Image
          source={require('../../../assets/images/logo.png')}
          style={{ width: 160, height: 160, alignSelf: 'center' }}
          resizeMode="contain"
        />
        <Text style={{ fontSize: 28, fontWeight: '800', textAlign: 'center' }}>Criar Conta</Text>

        <TextInput
          placeholder="E-mail"
          autoCapitalize="none"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
          style={estilos.input}
        />
        <TextInput
          placeholder="Nome de usuário"
          autoCapitalize="none"
          value={nome}
          onChangeText={setNome}
          style={estilos.input}
        />
        <TextInput
          placeholder="Senha"
          secureTextEntry
          value={senha}
          onChangeText={setSenha}
          style={estilos.input}
        />

        <Text
          style={{ color: erro ? cores.erro : cores.textoSuave, fontSize: 12, textAlign: 'center' }}
        >
          {erro || '* A senha deve conter ao menos 6 caracteres'}
        </Text>

        <Pressable onPress={aoCriar} disabled={carregando} style={estilos.botao}>
          {carregando ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={estilos.botaoTexto}>Criar Conta</Text>
          )}
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const estilos = {
  input: { backgroundColor: cores.fundoInput, borderRadius: 12, padding: 14, fontSize: 16 },
  botao: {
    backgroundColor: cores.primaria,
    borderRadius: 12,
    padding: 14,
    alignItems: 'center' as const,
  },
  botaoTexto: { color: '#fff', fontWeight: '700' as const, fontSize: 16 },
};