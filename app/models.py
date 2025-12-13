from app import db

class Projeto(db.Model):
    __tablename__ = 'projetos'

    id = db.Column(db.Integer, primary_key=True)
    nome = db.Column(db.String(100), nullable=False)
    dependencias = db.Column(db.String(200))

    tarefas = db.relationship('Tarefa', backref='projeto', cascade="all, delete-orphan")

    def to_dict(self):
        return {
            'id': self.id,
            'nome': self.nome,
            'dependencias': self.dependencias
        }

class Tarefa(db.Model):
    __tablename__ = 'tarefas'

    id = db.Column(db.Integer, primary_key=True)
    titulo = db.Column(db.String(200), nullable=False)
    prazo = db.Column(db.String(20))
    status = db.Column(db.String(20), default='todo')  # 'todo', 'doing', 'done'
    projeto_id = db.Column(db.Integer, db.ForeignKey('projetos.id'), nullable=False)

    def to_dict(self):
        return {
            'id': self.id,
            'titulo': self.titulo,
            'prazo': self.prazo,
            'status': self.status,
            "projeto_id": self.projeto_id

        }