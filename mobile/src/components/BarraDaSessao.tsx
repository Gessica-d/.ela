import { Text, View } from 'react-native';
import { useAuth } from '../contexts/AuthContext';
import { Botao, COR } from './Formulario';

export function BarraDaSessao() {
  const { usuario, sair } = useAuth();

  return (
    <View
      style={{
        padding: 16,
        gap: 10,
        backgroundColor: '#FFFFFF',
      }}
    >
      <Text style={{ fontSize: 13, color: COR.suave }}>Sessão iniciada como</Text>
      <Text style={{ fontSize: 17, fontWeight: '700', color: COR.texto }}>
        {usuario?.nome} ({usuario?.email})
      </Text>
      <Botao titulo="Sair" onPress={sair} secundario />
    </View>
  );
}