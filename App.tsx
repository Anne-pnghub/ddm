import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  View,
  Button,
  ScrollView,
  Platform,
} from 'react-native';
import type { SQLiteDatabase } from 'expo-sqlite';
import {
  openDatabase,
  createTable,
  inserirTarefa,
  listarTarefas,
  atualizarTarefa,
  deletarTarefa,
  Tarefa,
} from './Banco/Config';

export default function App() {
  const [db, setDb] = useState<SQLiteDatabase | null>(null);

  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');
  const [concluida, setConcluida] = useState(false);

  const [tarefas, setTarefas] = useState<Tarefa[]>([]);
  const [editandoId, setEditandoId] = useState<number | null>(null);

  async function carregarTarefas(dbInstancia?: SQLiteDatabase | null) {
    const database = dbInstancia ?? db;
    if (!database) return;

    const lista = await listarTarefas(database);
    setTarefas(lista);
  }

  useEffect(() => {
    (async () => {

      // Evitar rodar no navegador (SQLite não funciona na web)
      if (Platform.OS === 'web') {
        console.log('SQLite não suporta web neste projeto.');
        return;
      }

      const database = await openDatabase();
      await createTable(database);
      setDb(database);
      await carregarTarefas(database);
    })();
  }, []);

  async function salvarTarefa() {
    if (Platform.OS === 'web') {
      alert('CRUD só funciona no app mobile (SQLite nativo).');
      return;
    }

    if (!db) return;
    if (!titulo.trim()) {
      alert('Digite um título');
      return;
    }

    if (editandoId === null) {
      await inserirTarefa(titulo, descricao, db);
    } else {
      await atualizarTarefa(editandoId, titulo, descricao, concluida, db);
      setEditandoId(null);
      setConcluida(false);
    }

    setTitulo('');
    setDescricao('');
    carregarTarefas();
  }

  function editarTarefa(tarefa: Tarefa) {
    setEditandoId(tarefa.ID_TAREFA);
    setTitulo(tarefa.TITULO);
    setDescricao(tarefa.DESCRICAO ?? '');
    setConcluida(tarefa.CONCLUIDA === 1);
  }

  async function removerTarefa(id: number) {
    if (!db) return;
    await deletarTarefa(id, db);
    carregarTarefas();
  }

  async function alternarConcluida(tarefa: Tarefa) {
    if (!db) return;
    await atualizarTarefa(
      tarefa.ID_TAREFA,
      tarefa.TITULO,
      tarefa.DESCRICAO ?? '',
      tarefa.CONCLUIDA === 0,
      db
    );
    carregarTarefas();
  }

  return (
    <View style={styles.container}>
      <StatusBar style="auto" />

      <Text style={styles.tituloApp}>Gerenciamento de Tarefas</Text>

      <View style={styles.card}>
        <Text style={styles.label}>Título</Text>
        <TextInput
          style={styles.input}
          placeholder="Digite o título"
          value={titulo}
          onChangeText={setTitulo}
        />

        <Text style={styles.label}>Descrição</Text>
        <TextInput
          style={[styles.input, { height: 70 }]}
          placeholder="Digite uma descrição (Opcional)"
          value={descricao}
          onChangeText={setDescricao}
          multiline
        />

        <View style={{ marginTop: 10 }}>
          <Button
            title={editandoId === null ? 'Salvar Tarefa' : 'Atualizar Tarefa'}
            onPress={salvarTarefa}
          />
        </View>
      </View>

      <Text style={styles.subtitulo}>Lista de Tarefas</Text>

      <ScrollView style={{ width: '100%' }}>
        {tarefas.map((tarefa, index) => (
          <View
            key={tarefa.ID_TAREFA}
            style={[
              styles.tarefaItem,
              tarefa.CONCLUIDA === 1 && styles.tarefaConcluida,
            ]}
          >
            <View style={{ flex: 1 }}>
              <Text style={styles.tarefaTitulo}>
                #{index + 1} - {tarefa.TITULO}
              </Text>

              {tarefa.DESCRICAO ? (
                <Text style={styles.tarefaDescricao}>
                  {tarefa.DESCRICAO}
                </Text>
              ) : null}

              <Text style={styles.tarefaStatus}>
                Status: {tarefa.CONCLUIDA === 1 ? 'Concluída' : 'Pendente'}
              </Text>
            </View>

            <View style={styles.botoesLinha}>
              <View style={styles.botao}>
                <Button title="Editar" onPress={() => editarTarefa(tarefa)} />
              </View>

              <View style={styles.botao}>
                <Button
                  title={tarefa.CONCLUIDA === 1 ? 'Reabrir' : 'Concluir'}
                  onPress={() => alternarConcluida(tarefa)}
                />
              </View>

              <View style={styles.botao}>
                <Button
                  title="Excluir"
                  color="red"
                  onPress={() => removerTarefa(tarefa.ID_TAREFA)}
                />
              </View>
            </View>
          </View>
        ))}

        {tarefas.length === 0 && (
          <Text style={{ textAlign: 'center', marginTop: 20 }}>
            Nenhuma tarefa cadastrada.
          </Text>
        )}
      </ScrollView>
    </View>
  );
}

// Estilos
const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 60,
    paddingHorizontal: 16,
    backgroundColor: '#f5f5f5',
  },
  tituloApp: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 12,
    textAlign: 'center',
  },
  card: {
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
    elevation: 2,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 6,
    marginTop: 4,
    backgroundColor: '#fff',
  },
  subtitulo: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  tarefaItem: {
    backgroundColor: '#ffffff',
    marginBottom: 8,
    borderRadius: 8,
    padding: 10,
    elevation: 1,
  },
  tarefaConcluida: {
    backgroundColor: '#cfffd6',
  },
  tarefaTitulo: {
    fontSize: 16,
    fontWeight: '600',
  },
  tarefaDescricao: {
    fontSize: 14,
    marginTop: 4,
  },
  tarefaStatus: {
    fontSize: 12,
    marginTop: 4,
    fontStyle: 'italic',
  },
  botoesLinha: {
    flexDirection: 'row',
    marginTop: 8,
    justifyContent: 'space-between',
  },
  botao: {
    flex: 1,
    marginHorizontal: 2,
  },
});
