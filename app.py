from flask import Flask, render_template, request, jsonify
import sqlite3
import os
# from datetime import date  <-- Removi pois não estava sendo usado

app = Flask(__name__)

def get_db_connection():
    conn = sqlite3.connect('data/projetos.db')
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    if not os.path.exists('data'):
        os.makedirs('data')
    
    conn = get_db_connection()

    # Cria tabela de projetos
    conn.execute('''
        CREATE TABLE IF NOT EXISTS projetos (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nome TEXT NOT NULL,
            dependencias TEXT
        )
    ''') # Corrigido de 'dependecias' para 'dependencias'

    # Cria tabela de tarefas
    # CORREÇÃO: Removemos o conn.close() que existia aqui antes
    conn.execute('''
        CREATE TABLE IF NOT EXISTS tarefas (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            projeto_id INTEGER NOT NULL,
            titulo TEXT NOT NULL,
            prazo TEXT,
            status TEXT DEFAULT 'todo', -- Valores: 'todo', 'doing', 'done'
            FOREIGN KEY (projeto_id) REFERENCES projetos (id)
        )
    ''') # Corrigido de 'INTERGER' para 'INTEGER'

    conn.commit()
    conn.close() # Fechamos apenas no final de tudo

@app.route('/')
def index():
    return render_template('index.html')

# --- ROTAS DE PROJETOS --- 

@app.route('/api/projetos', methods=['GET'])
def get_projetos():
    conn = get_db_connection()
    projetos = conn.execute('SELECT * FROM projetos').fetchall()
    conn.close()
    projetos_list = [dict(projeto) for projeto in projetos]
    return jsonify(projetos_list)

@app.route('/api/projetos', methods=['POST'])
def create_projeto():
    dados = request.get_json()
    conn = get_db_connection()
    cursor = conn.cursor()
    # Usando .get com valor padrão para evitar erro se o campo faltar
    nome_proj = dados.get('nome')
    deps = dados.get('dependencias', '') or dados.get('dependecias', '') # Fallback para compatibilidade

    cursor.execute('INSERT INTO projetos (nome, dependencias) VALUES (?, ?)', 
                   (nome_proj, deps))
    projeto_id = cursor.lastrowid
    conn.commit()
    conn.close()
    return jsonify({'id': projeto_id, 'nome': nome_proj, 'dependencias': deps})


# --- ROTAS DE TAREFAS ---

# Ajuste sugerido na rota: adicionei /tarefas ao final para ficar mais claro
@app.route('/api/projetos/<int:projeto_id>/tarefas', methods=['GET'])
def get_tarefas(projeto_id):
    conn = get_db_connection()
    tarefas = conn.execute('SELECT * FROM tarefas WHERE projeto_id = ?', (projeto_id,)).fetchall()
    conn.close()
    tarefas_list = [dict(tarefa) for tarefa in tarefas]
    return jsonify(tarefas_list)

@app.route('/api/tarefas', methods=['POST'])
def create_tarefa():
    dados = request.get_json()
    conn = get_db_connection()
    prazo = dados.get('prazo') or None 
    conn.execute('INSERT INTO tarefas (projeto_id, titulo, prazo) VALUES (?, ?, ?)',
                 (dados['projeto_id'], dados['titulo'], prazo))
    conn.commit()
    conn.close()
    return jsonify({'status': 'sucesso'})

@app.route('/api/tarefas/<int:id>/status', methods=['PUT'])
def update_tarefa_status(id):
    dados = request.get_json()
    novo_status = dados.get('status') # O frontend enviará 'todo', 'doing' ou 'done'
    
    # Validação simples
    if novo_status not in ['todo', 'doing', 'done']:
        return jsonify({'erro': 'Status inválido'}), 400

    conn = get_db_connection()
    conn.execute('UPDATE tarefas SET status = ? WHERE id = ?', (novo_status, id))
    conn.commit()
    conn.close()
    return jsonify({'status': 'atualizado', 'novo_status': novo_status})

@app.route('/api/projetos/<int:projeto_id>', methods=['DELETE'])
def delete_projeto(projeto_id):
    conn = get_db_connection()
    # Deleta tarefas associadas primeiro
    conn.execute('DELETE FROM tarefas WHERE projeto_id = ?', (projeto_id,))
    # Depois deleta o projeto
    conn.execute('DELETE FROM projetos WHERE id = ?', (projeto_id,))
    conn.commit()
    conn.close()
    return jsonify({'status': 'projeto deletado'})

if __name__ == '__main__':
    init_db()
    app.run(debug=True)