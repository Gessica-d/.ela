import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Image, Pressable, ScrollView, Text, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../contexts/AuthContext';
import { cores } from '../../theme';

export default function Login() {
  const { entrar, entrarModoDev } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);

  async function aoEntrar() {
    setErro('');
    setCarregando(true);
    try {
      await entrar(email, senha);
    } catch (e) {
      setErro((e as Error).message);
    } finally {
      setCarregando(false);
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: cores.fundo }}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 32, gap: 14 }}
      >
        <Image
          source={require('../../../assets/images/logo.png')}
          style={{ width: 200, height: 200, alignSelf: 'center' }}
          resizeMode="contain"
        />
        <Text style={{ fontSize: 28, fontWeight: '800', textAlign: 'center' }}>Entrar</Text>

        <TextInput
          placeholder="E-mail"
          autoCapitalize="none"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
          style={estilos.input}
        />
        <TextInput
          placeholder="Senha"
          secureTextEntry
          value={senha}
          onChangeText={setSenha}
          style={estilos.input}
        />

        {erro ? <Text style={{ color: cores.erro, textAlign: 'center' }}>{erro}</Text> : null}

        <Pressable onPress={aoEntrar} disabled={carregando} style={estilos.botao}>
          {carregando ? <ActivityIndicator color="#fff" /> : <Text style={estilos.botaoTexto}>Entrar</Text>}
        </Pressable>

        <Pressable onPress={() => router.push('/cadastro')} style={{ marginTop: 8 }}>
          <Text style={{ textAlign: 'center', color: cores.primaria }}>
            Ainda não tem conta? Cadastre-se
          </Text>
        </Pressable>

        {__DEV__ ? (
          <Pressable onPress={entrarModoDev} style={{ marginTop: 24 }}>
            <Text
              style={{
                textAlign: 'center',
                color: cores.textoSuave,
                textDecorationLine: 'underline',
              }}
            >
              Entrar sem conta (modo desenvolvimento)
            </Text>
          </Pressable>
        ) : null}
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