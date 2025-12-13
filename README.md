# 🚀 TaskFlow - Gerenciador de Projetos

O **TaskFlow** é uma aplicação web simples e eficiente para gerenciamento de projetos e tarefas. Ele permite criar projetos, definir dependências, adicionar tarefas com prazos e acompanhar o progresso visualmente através de uma interface moderna com tema escuro.

## ✨ Funcionalidades

* **Gerenciamento de Projetos:** Criação e exclusão de projetos.
* **Barra de Progresso:** Visualização automática da porcentagem de conclusão do projeto baseada nas tarefas finalizadas.
* **Controle de Tarefas:** Adição de tarefas com títulos e prazos.
* **Status Dinâmico:** Marcar tarefas como concluídas ou pendentes, com indicadores visuais de atraso.
* **Interface Dark Mode:** Design agradável focado na usabilidade.
* **API REST:** Backend estruturado servindo dados em JSON para o frontend.

## 🛠️ Tecnologias Utilizadas

* **Backend:** Python, Flask, Flask-SQLAlchemy.
* **Banco de Dados:** SQLite.
* **Validação de Dados:** Marshmallow.
* **Frontend:** HTML5, CSS3, JavaScript (Vanilla).
* **Migrações:** Flask-Migrate / Alembic.

## ⚙️ Como executar o projeto

### Pré-requisitos
* Python 3.x instalado.

### Passo a passo

1.  **Clone o repositório:**
    ```bash
    git clone [https://github.com/seu-usuario/taskflow.git](https://github.com/seu-usuario/taskflow.git)
    cd taskflow
    ```

2.  **Crie um ambiente virtual (recomendado):**
    ```bash
    python -m venv venv
    # Windows:
    venv\Scripts\activate
    # Linux/Mac:
    source venv/bin/activate
    ```

3.  **Instale as dependências:**
    ```bash
    pip install -r requirements.txt
    ```

4.  **Configure o Banco de Dados:**
    Como o arquivo do banco de dados está no `.gitignore`, você precisa criá-lo rodando as migrações:
    ```bash
    flask db upgrade
    ```

5.  **Execute a aplicação:**
    ```bash
    python app.py
    ```

6.  **Acesse no navegador:**
    Abra `http://127.0.0.1:5000`

## 📚 Documentação da API

O projeto possui endpoints para consumo interno:

| Método | Endpoint | Descrição |
| :--- | :--- | :--- |
| `GET` | `/api/projetos` | Lista todos os projetos e seu progresso. |
| `POST` | `/api/projetos` | Cria um novo projeto. |
| `DELETE` | `/api/projetos/<id>` | Deleta um projeto e suas tarefas. |
| `GET` | `/api/projetos/<id>/tarefas` | Lista tarefas de um projeto específico. |
| `POST` | `/api/tarefas` | Cria uma nova tarefa. |
| `PUT` | `/api/tarefas/<id>/status` | Alterna status (todo/done). |
