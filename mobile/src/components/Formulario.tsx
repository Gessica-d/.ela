import { ActivityIndicator, Pressable, Text, TextInput, TextInputProps, View } from 'react-native';

export const COR = {
  verde: '#3F6B0F',
  fundo: '#F7F8F2',
  texto: '#1B2A14',
  suave: '#4A5A3C',
  borda: '#CFD6BF',
  erro: '#A83F08',
};

type CampoProps = TextInputProps & { rotulo: string };

export function Campo({ rotulo, ...resto }: CampoProps) {
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={{ fontSize: 13, fontWeight: '600', color: COR.suave, marginBottom: 6 }}>
        {rotulo}
      </Text>
      <TextInput
        placeholderTextColor="#8A9580"
        style={{
          borderWidth: 1,
          borderColor: COR.borda,
          backgroundColor: '#FFFFFF',
          borderRadius: 12,
          paddingHorizontal: 14,
          paddingVertical: 12,
          fontSize: 16,
          color: COR.texto,
        }}
        {...resto}
      />
    </View>
  );
}

type BotaoProps = {
  titulo: string;
  onPress: () => void;
  carregando?: boolean;
  secundario?: boolean;
};

export function Botao({ titulo, onPress, carregando = false, secundario = false }: BotaoProps) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={carregando}
      style={{
        height: 52,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: secundario ? 'transparent' : COR.verde,
        borderWidth: secundario ? 1 : 0,
        borderColor: COR.verde,
        opacity: carregando ? 0.7 : 1,
      }}
    >
      {carregando ? (
        <ActivityIndicator color={secundario ? COR.verde : '#FFFFFF'} />
      ) : (
        <Text style={{ fontSize: 16, fontWeight: '700', color: secundario ? COR.verde : '#FFFFFF' }}>
          {titulo}
        </Text>
      )}
    </Pressable>
  );
}

export function MensagemDeErro({ texto }: { texto: string }) {
  if (!texto) return null;
  return <Text style={{ color: COR.erro, fontSize: 14, marginBottom: 12 }}>{texto}</Text>;
}