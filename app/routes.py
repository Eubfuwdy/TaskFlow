from flask import Blueprint, render_template, request, jsonify
from app import db
from app.models import Projeto, Tarefa

main = Blueprint('main', __name__)

@main.route('/')    
def index():
    return render_template('index.html')

# --- Rotas do Projeto ---
@main.route('/api/projetos', methods=['GET'])
def get_projetos():
    projetos = Projeto.query.all()
    return jsonify([p.to_dict() for p in projetos])

@main.route('/api/projetos', methods=['POST'])
def create_projeto():
    print("--> TENTANDO CRIAR PROJETO") # Log no terminal
    
    try:
        dados = request.get_json()
        print(f"--> DADOS RECEBIDOS: {dados}") # Ver o que chegou
        
        if not dados or 'nome' not in dados:
            print("--> ERRO: Nome faltando")
            return jsonify({'erro': 'Nome é obrigatório'}), 400

        novo_projeto = Projeto(nome=dados.get('nome'), dependencias=dados.get('dependencias'))
        
        db.session.add(novo_projeto)
        db.session.commit()
        
        print(f"--> SUCESSO! ID: {novo_projeto.id}")
        return jsonify(novo_projeto.to_dict()), 201

    except Exception as e:
        print(f"--> ERRO GRAVE NO SERVIDOR: {e}") # Mostra o erro real
        db.session.rollback() # Desfaz a tentativa falha
        return jsonify({'erro': str(e)}), 500

@main.route('/api/projetos/<int:projeto_id>', methods=['DELETE'])
def delete_projeto(projeto_id):
    # Encontra o projeto ou retorna 404
    projeto = Projeto.query.get_or_404(projeto_id)
    
    # Usa a session ligada ao objeto 'db'
    db.session.delete(projeto) 
    db.session.commit()
    
    return jsonify({'status': 'projeto deletado'})

# --- ROTAS DE TAREFAS ---
@main.route('/api/projetos/<int:projeto_id>/tarefas', methods=['GET'])
def get_tarefas(projeto_id):
    tarefas = Tarefa.query.filter_by(projeto_id=projeto_id).all()
    return jsonify([t.to_dict() for t in tarefas])

@main.route('/api/tarefas', methods=['POST'])
def create_tarefa():
    dados = request.get_json()
    nova_tarefa = Tarefa(projeto_id=dados['projeto_id'], titulo=dados['titulo'], prazo=dados.get('prazo'))
    db.session.add(nova_tarefa)
    db.session.commit()
    return jsonify(nova_tarefa.to_dict()), 201

@main.route('/api/tarefas/<int:id>/status', methods=['PUT'])
def update_tarefa_status(id):
    tarefa = Tarefa.query.get_or_404(id)
    dados = request.get_json()
    if dados['status'] in ['todo', 'doing', 'done']:
        tarefa.status = dados['status']
        db.session.commit()
        return jsonify(tarefa.to_dict())
    return jsonify({'erro': 'Status inválido'}), 400