import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { ItemBusca } from '../services/produtos';
import { COR } from './Formulario';

type Props = {
  produto: ItemBusca;
  onPress?: () => void;
};

export function CartaoProduto({ produto, onPress }: Props) {
  const [fotoFalhou, setFotoFalhou] = useState(false);
  const temFoto = Boolean(produto.imagemUrl) && !fotoFalhou;
  const marca = produto.marca ?? 'Marca não informada';

  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={`${produto.nome}, ${marca}`}
      onPress={onPress}
      disabled={!onPress}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: COR.borda,
        borderRadius: 14,
        padding: 10,
        marginBottom: 10,
      }}
    >
      <View
        style={{
          width: 64,
          height: 64,
          borderRadius: 10,
          backgroundColor: COR.fundo,
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
        }}
      >
        {temFoto ? (
          <Image
            source={{ uri: produto.imagemUrl as string }}
            style={{ width: 64, height: 64 }}
            contentFit="contain"
            onError={() => setFotoFalhou(true)}
          />
        ) : (
          <Ionicons name="fast-food-outline" size={28} color={COR.suave} />
        )}
      </View>

      <View style={{ flex: 1 }}>
        <Text numberOfLines={2} style={{ fontSize: 15, fontWeight: '700', color: COR.texto }}>
          {produto.nome}
        </Text>
        <Text numberOfLines={1} style={{ fontSize: 13, color: COR.suave, marginTop: 2 }}>
          {marca}
        </Text>
      </View>

      {onPress ? <Ionicons name="chevron-forward" size={20} color={COR.suave} /> : null}
    </Pressable>
  );
}