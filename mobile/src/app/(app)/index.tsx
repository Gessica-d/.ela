import { Text, View } from 'react-native';
import { BarraDaSessao } from '../../components/BarraDaSessao';

export default function Inicio() {
  return (
    <View style={{ flex: 1, padding: 16 }}>
      <BarraDaSessao />
      <Text>Tela inicial</Text>
      <Text>Aqui ficarão os atalhos do ELA.</Text>
    </View>
  );
}