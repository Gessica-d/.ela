import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BarraDaSessao } from '../../components/BarraDaSessao';
import { Chip } from '../../components/Chip';
import { Botao, COR, MensagemDeErro } from '../../components/Formulario';
import { api, mensagemDeErro } from '../../services/api';

type Objetivo = { codigo: string; nome: string };
type Filtro = { codigo: string; nome: string; tipo: 'alergia' | 'restricao' };
type Nutriente = {
  codigo: string;
  nome: string;
  unidade: string;
  tipoLimite: 'maximo' | 'minimo';
};
type Opcoes = { objetivos: Objetivo[]; filtros: Filtro[]; nutrientes: Nutriente[] };
type PerfilServidor = {
  existe: boolean;
  objetivo: string;
  filtros: string[];
  limites: { nutriente: string; valor: number | null; ativo: boolean }[];
};
type LimiteTela = { valor: string; ativo: boolean };

// "1,5" ou "1.5" vira 1.5. Vazio vira null. Texto invalido vira NaN
function numeroDoTexto(texto: string): number | null {
  const limpo = texto.trim().replace(',', '.');
  if (limpo === '') return null;
  return Number(limpo);
}

function Secao({ titulo }: { titulo: string }) {
  return (
    <Text
      style={{
        fontSize: 12,
        fontWeight: '700',
        letterSpacing: 0.5,
        textTransform: 'uppercase',
        color: COR.suave,
        marginTop: 24,
        marginBottom: 10,
      }}
    >
      {titulo}
    </Text>
  );
}

export default function MeuPerfil() {
  const [opcoes, setOpcoes] = useState<Opcoes | null>(null);
  const [objetivo, setObjetivo] = useState('sem_objetivo');
  const [filtros, setFiltros] = useState<string[]>([]);
  const [limites, setLimites] = useState<Record<string, LimiteTela>>({});
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');

  const carregar = useCallback(async () => {
    setCarregando(true);
    setErro('');
    try {
      const [respostaOpcoes, respostaPerfil] = await Promise.all([
        api.get<Opcoes>('/perfil/opcoes'),
        api.get<PerfilServidor>('/perfil'),
      ]);

      const perfil = respostaPerfil.data;
      setOpcoes(respostaOpcoes.data);
      setObjetivo(perfil.objetivo);
      setFiltros(perfil.filtros);

      const mapa: Record<string, LimiteTela> = {};
      for (const limite of perfil.limites) {
        mapa[limite.nutriente] = {
          valor: limite.valor === null ? '' : String(limite.valor).replace('.', ','),
          ativo: limite.ativo,
        };
      }
      setLimites(mapa);
    } catch (e) {
      setErro(mensagemDeErro(e));
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  function alternarFiltro(codigo: string) {
    setSucesso('');
    setFiltros((atual) =>
      atual.includes(codigo) ? atual.filter((c) => c !== codigo) : [...atual, codigo]
    );
  }

  function mudarLimite(codigo: string, mudanca: Partial<LimiteTela>) {
    setSucesso('');
    setLimites((atual) => {
      const anterior: LimiteTela = atual[codigo] ?? { valor: '', ativo: false };
      return { ...atual, [codigo]: { ...anterior, ...mudanca } };
    });
  }

  async function salvar() {
    setErro('');
    setSucesso('');
    if (!opcoes) return;

    const lista: { nutriente: string; valor: number | null; ativo: boolean }[] = [];
    for (const nutriente of opcoes.nutrientes) {
      const dados = limites[nutriente.codigo];
      if (!dados) continue;

      const valor = numeroDoTexto(dados.valor);
      if (valor !== null && (Number.isNaN(valor) || valor < 0)) {
        setErro(`Valor inválido para ${nutriente.nome}.`);
        return;
      }
      if (dados.ativo && valor === null) {
        setErro(`Informe um valor para ${nutriente.nome} ou desligue o limite.`);
        return;
      }
      if (valor !== null) {
        lista.push({ nutriente: nutriente.codigo, valor, ativo: dados.ativo });
      }
    }

    setSalvando(true);
    try {
      await api.put('/perfil', { objetivo, filtros, limites: lista });
      setSucesso('Perfil salvo!');
    } catch (e) {
      setErro(mensagemDeErro(e));
    } finally {
      setSalvando(false);
    }
  }

  // Carregando pela primeira vez
  if (carregando) {
    return (
      <SafeAreaView
        style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: COR.fundo }}
      >
        <ActivityIndicator size="large" color={COR.verde} />
      </SafeAreaView>
    );
  }

  // Falhou ao carregar as opcoes: mostra o erro e deixa tentar de novo
  if (!opcoes) {
    return (
      <SafeAreaView
        style={{ flex: 1, justifyContent: 'center', padding: 24, backgroundColor: COR.fundo }}
      >
        <MensagemDeErro texto={erro || 'Não foi possível carregar o perfil.'} />
        <Botao titulo="Tentar de novo" onPress={carregar} />
      </SafeAreaView>
    );
  }

  const alergias = opcoes.filtros.filter((f) => f.tipo === 'alergia');
  const restricoes = opcoes.filtros.filter((f) => f.tipo === 'restricao');

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COR.fundo }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={{ fontSize: 26, fontWeight: '700', color: COR.texto }}>
            Meu perfil alimentar
          </Text>
          <Text style={{ fontSize: 14, lineHeight: 21, color: COR.suave, marginTop: 6 }}>
            Usamos isso para classificar cada produto como Ótimo, Bom ou Ruim.
          </Text>

          <Secao titulo="Meu objetivo" />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {opcoes.objetivos.map((item) => (
              <Chip
                key={item.codigo}
                rotulo={item.nome}
                selecionado={objetivo === item.codigo}
                onPress={() => {
                  setSucesso('');
                  setObjetivo(item.codigo);
                }}
              />
            ))}
          </View>

          <Secao titulo="Alergias" />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {alergias.map((item) => (
              <Chip
                key={item.codigo}
                rotulo={item.nome}
                alerta
                selecionado={filtros.includes(item.codigo)}
                onPress={() => alternarFiltro(item.codigo)}
              />
            ))}
          </View>

          <Secao titulo="Dietas e restrições" />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {restricoes.map((item) => (
              <Chip
                key={item.codigo}
                rotulo={item.nome}
                selecionado={filtros.includes(item.codigo)}
                onPress={() => alternarFiltro(item.codigo)}
              />
            ))}
          </View>

          <Secao titulo="Limites nutricionais" />
          <Text style={{ fontSize: 13, color: COR.suave, marginBottom: 12 }}>
            Valores por 100 g ou 100 ml. Deixe desligado o que não importa para você.
          </Text>

          {opcoes.nutrientes.map((nutriente) => {
            const dados = limites[nutriente.codigo] ?? { valor: '', ativo: false };
            return (
              <View
                key={nutriente.codigo}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 10,
                  backgroundColor: '#FFFFFF',
                  borderWidth: 1,
                  borderColor: COR.borda,
                  borderRadius: 14,
                  padding: 12,
                  marginBottom: 10,
                }}
              >
                <View style={{ flex: 1 }}>
                  <Text style={{ fontWeight: '700', color: COR.texto }}>{nutriente.nome}</Text>
                  <Text style={{ fontSize: 12, color: COR.suave }}>
                    {nutriente.tipoLimite === 'maximo' ? 'máximo' : 'mínimo'}
                  </Text>
                </View>

                <TextInput
                  value={dados.valor}
                  onChangeText={(texto) => mudarLimite(nutriente.codigo, { valor: texto })}
                  keyboardType="decimal-pad"
                  placeholder="0"
                  placeholderTextColor="#8A9580"
                  accessibilityLabel={`Valor do limite de ${nutriente.nome}`}
                  style={{
                    width: 76,
                    textAlign: 'center',
                    borderWidth: 1,
                    borderColor: COR.borda,
                    borderRadius: 10,
                    paddingVertical: 8,
                    fontSize: 15,
                    color: COR.texto,
                    backgroundColor: COR.fundo,
                  }}
                />
                <Text style={{ width: 34, fontSize: 13, color: COR.suave }}>
                  {nutriente.unidade}
                </Text>

                <Switch
                  value={dados.ativo}
                  onValueChange={(ligado) => mudarLimite(nutriente.codigo, { ativo: ligado })}
                  trackColor={{ true: COR.verde, false: COR.borda }}
                  accessibilityLabel={`Ligar limite de ${nutriente.nome}`}
                />
              </View>
            );
          })}

          <View style={{ marginTop: 16 }}>
            <MensagemDeErro texto={erro} />
            {sucesso ? (
              <Text style={{ color: COR.verde, fontWeight: '700', marginBottom: 12 }}>
                ✓ {sucesso}
              </Text>
            ) : null}
            <Botao titulo="Salvar perfil" onPress={salvar} carregando={salvando} />
          </View>

          <View
            style={{
              marginTop: 28,
              borderRadius: 14,
              overflow: 'hidden',
              borderWidth: 1,
              borderColor: COR.borda,
            }}
          >
            <BarraDaSessao />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}