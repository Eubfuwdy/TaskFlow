from marshmallow import Schema, fields, validate, ValidationError

class ProjetoSchema(Schema):
    id = fields.Int(dump_only=True)
    nome = fields.Str(required=True, validate=validate.Length(min=1, error="Nome não pode ser vazio"))
    dependencias = fields.Str(allow_none=True)
    progresso = fields.Int(dump_only=True)

class TarefaSchema(Schema):
    id = fields.Int(dump_only=True)
    projeto_id = fields.Int(required=True)
    titulo = fields.Str(required=True, validate=validate.Length(min=1, error="Título não pode ser vazio"))
    prazo = fields.Date(allow_none=True, error_messages={"invalid": "Data inválida. Use o formato DD-MM-AAAA."})
    status = fields.Str(validate=validate.OneOf(["todo", "doing", "done"], error="Status inválido"))
    