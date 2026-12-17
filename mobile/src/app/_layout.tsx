import { Stack } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';
import { COR } from '../components/Formulario';
import { AuthProvider, useAuth } from '../contexts/AuthContext';

function Rotas() {
  const { usuario, carregando } = useAuth();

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
      <Stack.Protected guard={!!usuario} redirectTo="/login">
        <Stack.Screen name="(app)" />
        <Stack.Screen
          name="produto/[codigo]"
          options={{
            headerShown: true,
            title: 'Produto',
            headerTintColor: COR.verde,
            headerBackTitle: 'Voltar',
          }}
        />
      </Stack.Protected>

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