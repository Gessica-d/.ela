import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useLocalSearchParams } from 'expo-router';
import { ReactNode, useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Botao, COR, MensagemDeErro } from '../../components/Formulario';
import { mensagemDeErro } from '../../services/api';
import { buscarDetalhe, FichaProduto, Nutrientes } from '../../services/produtos';
import { nomeDoAlergeno, rotuloDaAnalise } from '../../services/rotulos';

const LINHAS: { chave: keyof Nutrientes; nome: string; unidade: string }[] = [
  { chave: 'calorias', nome: 'Calorias', unidade: 'kcal' },
  { chave: 'proteinas', nome: 'Proteínas', unidade: 'g' },
  { chave: 'carboidratos', nome: 'Carboidratos', unidade: 'g' },
  { chave: 'acucar', nome: 'Açúcares', unidade: 'g' },
  { chave: 'gorduras', nome: 'Gorduras totais', unidade: 'g' },
  { chave: 'gorduras_saturadas', nome: 'Gorduras saturadas', unidade: 'g' },
  { chave: 'fibras', nome: 'Fibras', unidade: 'g' },
  { chave: 'sodio', nome: 'Sódio', unidade: 'mg' },
];

// 5.6 vira "5,6 g". Dado ausente (null) vira null
function formatar(valor: number | null, unidade: string): string | null {
  if (valor === null) return null;
  return `${String(valor).replace('.', ',')} ${unidade}`;
}

function Secao({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <View style={{ marginTop: 24 }}>
      <Text
        style={{
          fontSize: 12,
          fontWeight: '700',
          letterSpacing: 0.5,
          textTransform: 'uppercase',
          color: COR.suave,
          marginBottom: 10,
        }}
      >
        {titulo}
      </Text>
      {children}
    </View>
  );
}

function LinhaNutriente({
  nome,
  valor,
  ultima,
}: {
  nome: string;
  valor: string | null;
  ultima: boolean;
}) {
  return (
    <View
      style={{
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 14,
        borderBottomWidth: ultima ? 0 : 1,
        borderBottomColor: COR.borda,
      }}
    >
      <Text style={{ fontSize: 15, color: COR.texto }}>{nome}</Text>
      {valor ? (
        <Text style={{ fontSize: 15, fontWeight: '700', color: COR.texto }}>{valor}</Text>
      ) : (
        <Text style={{ fontSize: 14, fontStyle: 'italic', color: COR.suave }}>não informado</Text>
      )}
    </View>
  );
}

export default function DetalheDoProduto() {
  const { codigo } = useLocalSearchParams<{ codigo: string }>();
  const [ficha, setFicha] = useState<FichaProduto | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [fotoFalhou, setFotoFalhou] = useState(false);

  const carregar = useCallback(async () => {
    if (!codigo) return;
    setCarregando(true);
    setErro('');
    setFotoFalhou(false);
    try {
      setFicha(await buscarDetalhe(codigo));
    } catch (e) {
      setFicha(null);
      setErro(mensagemDeErro(e));
    } finally {
      setCarregando(false);
    }
  }, [codigo]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  if (carregando) {
    return (
      <SafeAreaView
        edges={['left', 'right', 'bottom']}
        style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: COR.fundo }}
      >
        <ActivityIndicator size="large" color={COR.verde} />
      </SafeAreaView>
    );
  }

  if (!ficha) {
    return (
      <SafeAreaView
        edges={['left', 'right', 'bottom']}
        style={{ flex: 1, justifyContent: 'center', padding: 24, backgroundColor: COR.fundo }}
      >
        <MensagemDeErro texto={erro || 'Não foi possível carregar o produto.'} />
        <Botao titulo="Tentar de novo" onPress={carregar} />
      </SafeAreaView>
    );
  }

  const foto = ficha.imagemGrandeUrl ?? ficha.imagemUrl;
  const temFoto = Boolean(foto) && !fotoFalhou;
  const analise = ficha.analiseIngredientes
    .map(rotuloDaAnalise)
    .filter((rotulo): rotulo is string => rotulo !== null);

  return (
    <SafeAreaView edges={['left', 'right', 'bottom']} style={{ flex: 1, backgroundColor: COR.fundo }}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
        <View
          style={{
            height: 220,
            borderRadius: 14,
            backgroundColor: '#FFFFFF',
            borderWidth: 1,
            borderColor: COR.borda,
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
          }}
        >
          {temFoto ? (
            <Image
              source={{ uri: foto as string }}
              style={{ width: '100%', height: '100%' }}
              contentFit="contain"
              onError={() => setFotoFalhou(true)}
            />
          ) : (
            <Ionicons name="fast-food-outline" size={56} color={COR.suave} />
          )}
        </View>

        <Text style={{ fontSize: 24, fontWeight: '700', color: COR.texto, marginTop: 16 }}>
          {ficha.nome}
        </Text>
        <Text style={{ fontSize: 15, color: COR.suave, marginTop: 4 }}>
          {ficha.marca ?? 'Marca não informada'}
        </Text>
        <Text style={{ fontSize: 13, color: COR.suave, marginTop: 2 }}>
          Código de barras: {ficha.codigoBarras}
        </Text>

        <Secao titulo="Informações nutricionais (por 100 g ou 100 ml)">
          <View
            style={{
              backgroundColor: '#FFFFFF',
              borderWidth: 1,
              borderColor: COR.borda,
              borderRadius: 14,
            }}
          >
            {LINHAS.map((linha, indice) => (
              <LinhaNutriente
                key={linha.chave}
                nome={linha.nome}
                valor={formatar(ficha.nutrientes[linha.chave], linha.unidade)}
                ultima={indice === LINHAS.length - 1}
              />
            ))}
          </View>
          {ficha.sodioEstimadoPeloSal ? (
            <Text style={{ fontSize: 12, color: COR.suave, marginTop: 8 }}>
              O sódio foi estimado a partir do sal informado.
            </Text>
          ) : null}
        </Secao>

        <Secao titulo="Ingredientes">
          <Text style={{ fontSize: 15, lineHeight: 22, color: COR.texto }}>
            {ficha.ingredientes ?? 'Ingredientes não informados na base.'}
          </Text>
        </Secao>

        <Secao titulo="Alérgenos declarados">
          {ficha.alergenos.length > 0 ? (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
              {ficha.alergenos.map((tag) => (
                <View
                  key={tag}
                  style={{
                    paddingHorizontal: 12,
                    paddingVertical: 8,
                    borderRadius: 18,
                    borderWidth: 1,
                    borderColor: COR.erro,
                    backgroundColor: '#FDF1E8',
                    marginRight: 8,
                    marginBottom: 8,
                  }}
                >
                  <Text style={{ fontSize: 14, fontWeight: '700', color: COR.erro }}>
                    {nomeDoAlergeno(tag)}
                  </Text>
                </View>
              ))}
            </View>
          ) : (
            <Text style={{ fontSize: 15, color: COR.suave }}>
              Nenhum alérgeno declarado na base.
            </Text>
          )}
        </Secao>

        {analise.length > 0 ? (
          <Secao titulo="Análise dos ingredientes">
            {analise.map((rotulo) => (
              <Text key={rotulo} style={{ fontSize: 15, color: COR.texto, marginBottom: 4 }}>
                {rotulo}
              </Text>
            ))}
          </Secao>
        ) : null}

        <View
          style={{
            marginTop: 28,
            padding: 14,
            borderRadius: 14,
            backgroundColor: '#FFFFFF',
            borderWidth: 1,
            borderColor: COR.borda,
          }}
        >
          <Text style={{ fontSize: 13, lineHeight: 19, color: COR.suave }}>
            Fonte: Open Food Facts. Os dados são enviados por voluntários e podem estar incompletos
            ou desatualizados. Se você tem alergia ou restrição, confira sempre a embalagem do
            produto.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}