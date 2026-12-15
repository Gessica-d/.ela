import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { ComponentProps } from 'react';
import { cores } from '../../theme';

type NomeDoIcone = ComponentProps<typeof Ionicons>['name'];

// Monta o ícone de uma aba. O "as string" resolve o aviso de tipo da cor.
function icone(nome: NomeDoIcone) {
  return ({ color, size }: { color: unknown; size: number }) => (
    <Ionicons name={nome} color={color as string} size={size} />
  );
}

export default function AppLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: cores.primaria }}>
      <Tabs.Screen name="index" options={{ title: 'Buscar', tabBarIcon: icone('search') }} />
      <Tabs.Screen name="lista" options={{ title: 'Lista', tabBarIcon: icone('list') }} />
      <Tabs.Screen name="filtros" options={{ title: 'Filtros', tabBarIcon: icone('options') }} />
      <Tabs.Screen name="perfil" options={{ title: 'Perfil', tabBarIcon: icone('person') }} />
    </Tabs>
  );
}