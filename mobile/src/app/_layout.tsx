import { Stack } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';
import { COR } from '../components/Formulario';
import { AuthProvider, useAuth } from '../contexts/AuthContext';

function Rotas() {
  const { usuario, carregando } = useAuth();

  // Enquanto confere o token guardado, mostra uma tela de espera
  if (carregando) {
    return (
      <View
        style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: COR.fundo }}
      >
        <ActivityIndicator size="large" color={COR.verde} />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      {/* Telas internas: só com login. Sem login, vai para /login */}
      <Stack.Protected guard={!!usuario} redirectTo="/login">
        <Stack.Screen name="(app)" />
      </Stack.Protected>

      {/* Login e cadastro: só sem login. Logado, vai para a tela inicial */}
      <Stack.Protected guard={!usuario} redirectTo="/">
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <Rotas />
    </AuthProvider>
  );
}