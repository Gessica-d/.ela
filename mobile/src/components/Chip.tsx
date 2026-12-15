import { Pressable, Text } from 'react-native';
import { COR } from './Formulario';

type Props = {
  rotulo: string;
  selecionado: boolean;
  onPress: () => void;
  alerta?: boolean;
};

export function Chip({ rotulo, selecionado, onPress, alerta = false }: Props) {
  const corAtiva = alerta ? COR.erro : COR.verde;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: selecionado }}
      onPress={onPress}
      style={{
        minHeight: 44,
        justifyContent: 'center',
        paddingHorizontal: 14,
        borderRadius: 22,
        borderWidth: 1,
        marginRight: 8,
        marginBottom: 8,
        borderColor: selecionado ? corAtiva : COR.borda,
        backgroundColor: selecionado ? corAtiva : '#FFFFFF',
      }}
    >
      <Text
        style={{
          fontSize: 14,
          fontWeight: selecionado ? '700' : '400',
          color: selecionado ? '#FFFFFF' : COR.texto,
        }}
      >
        {selecionado ? '✓ ' : ''}
        {rotulo}
      </Text>
    </Pressable>
  );
}