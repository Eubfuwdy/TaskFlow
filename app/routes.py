from flask import Blueprint, render_template, request, jsonify
from app import db
from app.models import Projeto, Tarefa
from app.schemas import ProjetoSchema, TarefaSchema
from marshmallow import ValidationError

main = Blueprint('main', __name__)

projeto_schema = ProjetoSchema()
projetos_schema = ProjetoSchema(many=True)
tarefa_schema = TarefaSchema()
tarefas_schema = TarefaSchema(many=True)

@main.route('/')    
def index():
    from flask import render_template
    return render_template('index.html')

# --- Rotas do Projeto ---

@main.route('/api/projetos', methods=['GET'])
def get_projetos():
    projetos = Projeto.query.all()
    # Usa o schema para transformar objetos do banco em JSON
    return jsonify(projetos_schema.dump(projetos))

@main.route('/api/projetos', methods=['POST'])
def create_projeto():
    json_data = request.get_json()
    if not json_data:
        return jsonify({'erro': 'Nenhum dado enviado'}), 400

    try:
        # 1. Validação: O schema verifica os dados e retorna um dicionário limpo
        dados_validados = projeto_schema.load(json_data)
        
        # 2. Criação: Usa os dados validados
        novo_projeto = Projeto(
            nome=dados_validados['nome'], 
            dependencias=dados_validados.get('dependencias')
        )
        
        db.session.add(novo_projeto)
        db.session.commit()
        
        return jsonify(projeto_schema.dump(novo_projeto)), 201

    except ValidationError as err:
        # Retorna erro detalhado se a validação falhar (ex: nome vazio)
        return jsonify(err.messages), 400
    except Exception as e:
        db.session.rollback()
        return jsonify({'erro': 'Erro interno do servidor'}), 500

@main.route('/api/projetos/<int:projeto_id>', methods=['DELETE'])
def delete_projeto(projeto_id):
    projeto = Projeto.query.get_or_404(projeto_id)
    db.session.delete(projeto) 
    db.session.commit()
    return jsonify({'status': 'projeto deletado'})

# --- ROTAS DE TAREFAS ---

@main.route('/api/projetos/<int:projeto_id>/tarefas', methods=['GET'])
def get_tarefas(projeto_id):
    tarefas = Tarefa.query.filter_by(projeto_id=projeto_id).all()
    return jsonify(tarefas_schema.dump(tarefas))

@main.route('/api/tarefas', methods=['POST'])
def create_tarefa():
    json_data = request.get_json()
    try:
        dados = tarefa_schema.load(json_data)
        
        nova_tarefa = Tarefa(
            projeto_id=dados['projeto_id'], 
            titulo=dados['titulo'], 
            prazo=dados.get('prazo')
        )
        
        db.session.add(nova_tarefa)
        db.session.commit()
        return jsonify(tarefa_schema.dump(nova_tarefa)), 201
        
    except ValidationError as err:
        return jsonify(err.messages), 400

@main.route('/api/tarefas/<int:id>/status', methods=['PUT'])
def update_tarefa_status(id):
    tarefa = Tarefa.query.get_or_404(id)
    json_data = request.get_json()
    
    try:
        dados = tarefa_schema.load(json_data, partial=True)
        
        if 'status' in dados:
            tarefa.status = dados['status']
            db.session.commit()
            return jsonify(tarefa_schema.dump(tarefa))
            
    except ValidationError as err:
        return jsonify(err.messages), 400
        
    return jsonify({'erro': 'Nenhuma mudança detectada'}), 400