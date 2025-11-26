// Banco/Config.ts
import * as SQLite from 'expo-sqlite';

// Tipo da tarefa (pra usar no app)
export type Tarefa = {
  ID_TAREFA: number;
  TITULO: string;
  DESCRICAO: string;
  CONCLUIDA: number; // 0 = falso, 1 = verdadeiro
};

// Abrir/criar banco
export async function openDatabase() {
  try {
    const db = await SQLite.openDatabaseAsync('tarefasDb');
    console.log('Banco de dados criado/aberto');
    await db.execAsync('PRAGMA journal_mode = WAL;');
    return db;
  } catch (error) {
    console.log('Erro ao abrir/criar o banco de dados', error);
    throw error;
  }
}

// Criar tabela de tarefas
export async function createTable(db: SQLite.SQLiteDatabase) {
  try {
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS TAREFA (
        ID_TAREFA INTEGER PRIMARY KEY AUTOINCREMENT,
        TITULO TEXT NOT NULL,
        DESCRICAO TEXT,
        CONCLUIDA INTEGER DEFAULT 0
      );
    `);
    console.log('Tabela TAREFA criada');
  } catch (error) {
    console.log('Erro ao criar tabela', error);
  }
}

// Inserir tarefa
export async function inserirTarefa(
  titulo: string,
  descricao: string,
  db: SQLite.SQLiteDatabase
) {
  try {
    const resultado = await db.runAsync(
      'INSERT INTO TAREFA (TITULO, DESCRICAO) VALUES (?, ?);',
      titulo,
      descricao
    );
    console.log('Tarefa inserida! ID: ' + resultado.lastInsertRowId);
  } catch (error) {
    console.log('Erro ao inserir tarefa: ' + error);
  }
}

// Listar tarefas
export async function listarTarefas(
  db: SQLite.SQLiteDatabase
): Promise<Tarefa[]> {
  try {
    const resultado = await db.getAllAsync<Tarefa>('SELECT * FROM TAREFA;');
    return resultado;
  } catch (error) {
    console.log('Erro ao listar tarefas: ' + error);
    return [];
  }
}

// Atualizar tarefa
export async function atualizarTarefa(
  id: number,
  titulo: string,
  descricao: string,
  concluida: boolean,
  db: SQLite.SQLiteDatabase
) {
  try {
    await db.runAsync(
      `
      UPDATE TAREFA
      SET TITULO = ?,
          DESCRICAO = ?,
          CONCLUIDA = ?
      WHERE ID_TAREFA = ?;
      `,
      titulo,
      descricao,
      concluida ? 1 : 0,
      id
    );
    console.log('Tarefa atualizada com sucesso');
  } catch (erro) {
    console.log('Erro ao alterar dados ' + erro);
  }
}

// Deletar tarefa
export async function deletarTarefa(id: number, db: SQLite.SQLiteDatabase) {
  try {
    await db.runAsync('DELETE FROM TAREFA WHERE ID_TAREFA = ?;', id);
    console.log('Tarefa deletada com sucesso');
  } catch (erro) {
    console.log('Erro ao deletar tarefa ' + erro);
  }
}
