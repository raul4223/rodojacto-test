# Rodojacto - Sistema de Gestão de Organizações, Colaboradores e Dispositivos

Este é um projeto full-stack completo desenvolvido como solução para o desafio técnico para vaga de estágio. O sistema permite visualizar, cadastrar e interagir de forma segura com organizações, colaboradores e dispositivos de acordo com perfis de acesso definidos.

---

## 🚀 Tecnologias Utilizadas

### Back-End:

- **Spring Boot 4.0.6 (com Kotlin 2.2.21)**
- **Spring Security 6.x**
- **JWT (Json Web Token)** para autenticação sem estado (stateless)
- **Spring Data JPA** (Hibernate)
- **MySQL Driver**
- **Validation API** (Validação automatizada de dados de entrada)

### Front-End:

- **Angular 21.0.4** (Standalone Components e Angular Signals)
- **Sintaxe Moderna de Fluxo de Controle (`@if` e `@for` com `track`)**: Código 100% atualizado para os novos padrões do Angular 17+, eliminando o uso de diretivas legadas (`*ngIf` e `*ngFor`), reduzindo o tamanho de bundle e otimizando a compilação.
- **TypeScript** & **RxJS**
- **Angular Router** (com controle fino de acessos por `AuthGuard`)
- **Vanilla CSS** com sistema visual premium e responsivo (Dark-first layout com efeitos glassmorphism e paletas baseadas em HSL)

### Banco de Dados & Infraestrutura:

- **MySQL 8.0**
- **Docker & Docker Compose** para conteinerização rápida do banco de dados

---

## 🔒 Regras de Acesso e Perfis (Security Design)

O sistema possui dois níveis de acesso que são validados rigorosamente no **Back-End (Service Layer)** e integrados no **Front-End (Angular Guards e Diretivas)**:

1. **OPERATOR**

   - **Leitura limitada**: Consegue visualizar apenas a sua própria organização, os colaboradores de sua organização e os dispositivos vinculados a ela.
   - **Bloqueio de escrita**: Qualquer tentativa de criar, editar (via PATCH) ou remover registros resultará em erro `403 Forbidden`.
   - **Interface Dinâmica**: Os botões de cadastro, edição e exclusão são ocultados e as rotas de formulários são protegidas pelo `authGuard`.
2. **MANAGER**

   - **Acesso total**: Pode visualizar todas as organizações, colaboradores e dispositivos do sistema.
   - **Permissões completas**: Semáforo verde para criar, editar (via PATCH) e excluir qualquer registro.

---

## 🔑 Usuários e Credenciais de Teste (Sementes)

A base de dados é automaticamente alimentada na inicialização do back-end através de um `DatabaseSeeder` seguro que criptografa as senhas usando **BCrypt**:

| Perfil             | E-mail corporativo            | Senha de Teste | Organização Vinculada |
| :----------------- | :---------------------------- | :------------- | :---------------------- |
| **MANAGER**  | `manager@email.com`         | `123456`     | Rodojacto Tecnologia    |
| **OPERATOR** | `operator@email.com`        | `123456`     | Rodojacto Tecnologia    |
| **OPERATOR** | `operatorexemplo@email.com` | `123456`     | Empresa Exemplo         |

---

## 📁 Estrutura de Pastas do Projeto

```text
rodojacto-test/
├── docker-compose.yml           # Orquestração do MySQL no Docker
├── README.md                    # Documentação oficial
├── backend/                     # Código fonte da API Spring Boot
│   ├── mvnw                     # Maven Wrapper para execução local
│   ├── pom.xml                  # Gerenciador de dependências Maven
│   └── src/
│       ├── main/kotlin/com/rodojacto/api/
│       │   ├── config/          # Seeder de banco de dados
│       │   ├── controller/      # Endpoints REST expostos
│       │   ├── dto/             # Request & Response DTOs
│       │   ├── entity/          # Entidades JPA (MySQL)
│       │   ├── enums/           # Níveis de acesso (AccessLevel)
│       │   ├── exception/       # Controlador global de exceções HTTP
│       │   ├── repository/      # Interfaces de acesso ao banco (JPA)
│       │   ├── security/        # Configurações JWT e Spring Security 6.x
│       │   └── service/         # Regras de negócio e filtros de acesso
│       └── resources/
│           └── application.yml  # Configurações e variáveis de ambiente
└── frontend/                    # Código fonte do cliente Angular
    ├── package.json             # Dependências Node.js
    ├── angular.json             # Configuração do Angular Workspace
    └── src/
        ├── index.html       
        ├── styles.css           # Design System Premium Global (Glassmorphic)
        └── app/
            ├── app.routes.ts    # Rotas declarativas e AuthGuard
            ├── app.config.ts    # Configurações globais (HTTP e Interceptors)
            ├── core/
            │   ├── guards/      # AuthGuard (Guarda de Rota)
            │   ├── interceptors/# Interceptor HTTP (Anexa JWT automaticamente)
            │   ├── models/      # Interfaces TypeScript
            │   └── services/    # Serviços de Consumo de API (com PATCH)
            ├── layout/
            │   └── main-layout/ # Sidebar e Layout Master
            └── pages/
                ├── login/       # Tela de login
                ├── dashboard/   # Resumo e cards de dados
                ├── organizations/
                ├── collaborators/
                └── devices/
```

---

## 🛠️ Como Executar o Projeto Localmente

### Passo 1: Subir o banco de dados MySQL via Docker

Na raiz do projeto (onde está localizado o `docker-compose.yml`), execute o comando:

```bash
docker-compose up -d
```

> Isso iniciará um contêiner MySQL na porta `3306` com a base de dados `rodojacto_db` configurada.

### Passo 2: Executar o Back-end (Spring Boot)

1. Navegue para a pasta `backend`:
   ```bash
   cd backend
   ```
2. Dê permissão de execução ao Maven Wrapper (no Linux/macOS) e inicie a API:
   ```bash
   chmod +x mvnw
   ./mvnw spring-boot:run
   ```

> A API estará rodando no endereço `http://localhost:8080`. Os dados iniciais de teste (seed) serão criados automaticamente caso o banco esteja vazio.

### Passo 3: Executar o Front-end (Angular)

1. Abra um terminal na pasta `frontend`:
   ```bash
   cd frontend
   ```
2. Instale as dependências do Node.js (caso não estejam instaladas):
   ```bash
   npm install
   ```
3. Inicie o servidor de desenvolvimento:
   ```bash
   npm start
   ```

> O painel administrativo estará acessível no seu navegador em `http://localhost:4200`.

---

## ⚙️ Variáveis de Ambiente Configuradas

No arquivo `backend/src/main/resources/application.yml`, o sistema já mapeia variáveis de ambiente com valores de fallback seguros para facilitar a homologação imediata:

- **DB_HOST**: Host do MySQL (padrão: `localhost`)
- **DB_PORT**: Porta do MySQL (padrão: `3306`)
- **DB_NAME**: Nome do Banco (padrão: `rodojacto_db`)
- **DB_USER**: Usuário do Banco (padrão: `rodojacto_user`)
- **DB_PASSWORD**: Senha do Banco (padrão: `rodojacto_password`)
- **JWT_SECRET**: Chave secreta de assinatura do token (padrão: `rodojacto_super_secret_jwt_key_2026_internship_challenge_must_be_long_enough`)
- **JWT_EXPIRATION**: Expiração do token (padrão: `86400000` ms - 1 dia)

---

## 🔬 Testes Unitários

O projeto conta com testes unitários cobrindo as validações de regras de negócios dos serviços principais e separação de visualização entre MANAGER e OPERATOR.

Para executar os testes automatizados da API:

```bash
cd backend
./mvnw test
```

---

## 🔗 Endpoints Principais da API

### Públicos:

* **POST** `/auth/login` - Autentica credenciais.
  - *Request Body*: `{ "email": "manager@email.com", "password": "123456" }`
  - *Response Body*: Contém o token JWT e dados do colaborador.

### Protegidos (Requer token `Authorization: Bearer <JWT>`):

* **Organizações**:
  - `GET /organizations` - Lista visíveis.
  - `GET /organizations/{id}` - Detalha organização.
  - `POST /organizations` - Cria (MANAGER).
  - `PATCH /organizations/{id}` - Atualização Parcial/Completa (MANAGER).
  - `DELETE /organizations/{id}` - Remove (MANAGER).
* **Colaboradores**:
  - `GET /collaborators` - Lista visíveis.
  - `GET /collaborators/{id}` - Detalha colaborador.
  - `POST /collaborators` - Cria (MANAGER).
  - `PATCH /collaborators/{id}` - Atualização (MANAGER).
  - `DELETE /collaborators/{id}` - Remove (MANAGER).
* **Dispositivos**:
  - `GET /devices` - Lista visíveis.
  - `GET /devices/{id}` - Detalha dispositivo.
  - `POST /devices` - Cria (MANAGER).
  - `PATCH /devices/{id}` - Atualização (MANAGER).
  - `DELETE /devices/{id}` - Remove (MANAGER).
