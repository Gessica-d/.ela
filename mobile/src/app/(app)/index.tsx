import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Keyboard,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CartaoProduto } from '../../components/CartaoProduto';
import { Botao, COR, MensagemDeErro } from '../../components/Formulario';
import { mensagemDeErro } from '../../services/api';
import { buscarProdutos, ItemBusca } from '../../services/produtos';

export default function Buscar() {
  const router = useRouter();
  const [texto, setTexto] = useState('');
  const [termoAtual, setTermoAtual] = useState('');
  const [itens, setItens] = useState<ItemBusca[]>([]);
  const [total, setTotal] = useState(0);
  const [pagina, setPagina] = useState(1);
  const [buscou, setBuscou] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [carregandoMais, setCarregandoMais] = useState(false);
  const [erro, setErro] = useState('');

  // Numera cada busca. Se o usuario buscar de novo antes da resposta chegar,
  // a resposta antiga e descartada.
  const numeroDoPedido = useRef(0);

  async function buscar() {
    const termo = texto.trim();
    if (termo.length < 2) {
      setErro('Digite pelo menos 2 letras para buscar.');
      return;
    }

    Keyboard.dismiss();
    const meuPedido = ++numeroDoPedido.current;
    setErro('');
    setCarregando(true);

    try {
      const dados = await buscarProdutos(termo, 1);
      if (meuPedido !== numeroDoPedido.current) return;

      setTermoAtual(termo);
      setItens(dados.itens);
      setTotal(dados.total);
      setPagina(1);
      setBuscou(true);
    } catch (e) {
      if (meuPedido !== numeroDoPedido.current) return;
      setItens([]);
      setTotal(0);
      setBuscou(false);
      setErro(mensagemDeErro(e));
    } finally {
      if (meuPedido === numeroDoPedido.current) setCarregando(false);
    }
  }

  async function carregarMais() {
    if (carregandoMais || carregando || itens.length >= total) return;

    const meuPedido = numeroDoPedido.current;
    setCarregandoMais(true);
    try {
      const dados = await buscarProdutos(termoAtual, pagina + 1);
      if (meuPedido !== numeroDoPedido.current) return;

      const novos = dados.itens.filter(
        (novo) => !itens.some((atual) => atual.codigoBarras === novo.codigoBarras)
      );
      if (novos.length === 0) {
        setTotal(itens.length); // acabou: esconde o botao "Ver mais"
      } else {
        setItens([...itens, ...novos]);
        setPagina(pagina + 1);
      }
    } catch (e) {
      setErro(mensagemDeErro(e));
    } finally {
      setCarregandoMais(false);
    }
  }

  const textoDeResultados = `${total} ${total === 1 ? 'resultado' : 'resultados'} para “${termoAtual}”`;

  const aviso = carregando ? (
    <View style={{ paddingVertical: 40, alignItems: 'center' }}>
      <ActivityIndicator size="large" color={COR.verde} />
    </View>
  ) : buscou ? (
    <View style={{ paddingVertical: 40, alignItems: 'center' }}>
      <Text style={{ fontSize: 16, fontWeight: '700', color: COR.texto, textAlign: 'center' }}>
        Nenhum produto encontrado para “{termoAtual}”.
      </Text>
      <Text style={{ fontSize: 14, color: COR.suave, marginTop: 6, textAlign: 'center' }}>
        Tente outro nome ou menos palavras.
      </Text>
    </View>
  ) : erro ? null : (
    <View style={{ paddingVertical: 40, alignItems: 'center' }}>
      <Ionicons name="search-outline" size={40} color={COR.suave} />
      <Text style={{ fontSize: 14, color: COR.suave, marginTop: 10, textAlign: 'center' }}>
        Digite o nome de um produto e toque em buscar.
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COR.fundo }}>
      <View style={{ padding: 20, paddingBottom: 8 }}>
        <Text style={{ fontSize: 26, fontWeight: '700', color: COR.texto }}>Buscar produtos</Text>

        <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
          <TextInput
            value={texto}
            onChangeText={setTexto}
            onSubmitEditing={buscar}
            returnKeyType="search"
            placeholder="Ex.: molho de tomate"
            placeholderTextColor="#8A9580"
            autoCorrect={false}
            style={{
              flex: 1,
              height: 48,
              borderWidth: 1,
              borderColor: COR.borda,
              backgroundColor: '#FFFFFF',
              borderRadius: 12,
              paddingHorizontal: 14,
              fontSize: 16,
              color: COR.texto,
            }}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Buscar"
            onPress={buscar}
            disabled={carregando}
            style={{
              width: 52,
              height: 48,
              borderRadius: 12,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: COR.verde,
              opacity: carregando ? 0.7 : 1,
            }}
          >
            <Ionicons name="search" size={22} color="#FFFFFF" />
          </Pressable>
        </View>

        <View style={{ marginTop: 10 }}>
          <MensagemDeErro texto={erro} />
        </View>
      </View>

      <FlatList
        data={carregando ? [] : itens}
        keyExtractor={(item) => item.codigoBarras}
        renderItem={({ item }) => (
          <CartaoProduto
            produto={item}
            onPress={() =>
              router.push({ pathname: '/produto/[codigo]', params: { codigo: item.codigoBarras } })
            }
          />
        )}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 24 }}
        ListHeaderComponent={
          buscou && !carregando && itens.length > 0 ? (
            <Text style={{ fontSize: 13, color: COR.suave, marginBottom: 10 }}>
              {textoDeResultados}
            </Text>
          ) : undefined
        }
                ListEmptyComponent={aviso ?? undefined}
        ListFooterComponent={
          !carregando && itens.length > 0 && itens.length < total ? (
            <View style={{ marginTop: 6 }}>
              <Botao
                titulo="Ver mais resultados"
                onPress={carregarMais}
                carregando={carregandoMais}
                secundario
              />
            </View>
          ) : undefined
        }
      />
    </SafeAreaView>
  );
}