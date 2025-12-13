from app import db
from datetime import date

class Projeto(db.Model):
    __tablename__ = 'projetos'

    id = db.Column(db.Integer, primary_key=True)
    nome = db.Column(db.String(100), nullable=False)
    dependencias = db.Column(db.String(200))

    # Relacionamento: Ao deletar projeto, deleta tarefas
    tarefas = db.relationship('Tarefa', backref='projeto', cascade="all, delete-orphan")

    @property
    def progresso(self):
        total_tarefas = len(self.tarefas)
        if total_tarefas == 0:
            return 0
        
        # Conta quantas tarefas estão concluídas ('done')
        tarefas_concluidas = len([t for t in self.tarefas if t.status == 'done'])
        
        # Retorna a porcentagem (0 a 100)
        return int((tarefas_concluidas / total_tarefas) * 100)

    def to_dict(self):
        return {
            'id': self.id,
            'nome': self.nome,
            'dependencias': self.dependencias,
            'progresso': self.progresso
        }

class Tarefa(db.Model):
    __tablename__ = 'tarefas'

    id = db.Column(db.Integer, primary_key=True)
    titulo = db.Column(db.String(200), nullable=False)
    prazo = db.Column(db.Date)
    status = db.Column(db.String(20), default='todo')
    projeto_id = db.Column(db.Integer, db.ForeignKey('projetos.id'), nullable=False)

    def to_dict(self):
        return {
            'id': self.id,
            'titulo': self.titulo,
            'prazo': self.prazo.isoformat() if self.prazo else None,
            'status': self.status,
            "projeto_id": self.projeto_id
        }