# 🎮 Palavrioska

Um jogo de palavras em Português inspirado em jogos de anagramas. A partir de uma palavra principal, os jogadores formam o maior número possível de palavras válidas usando apenas as letras disponíveis. Em modo multijogador, joga-se em tempo real contra outros utilizadores em salas privadas ou públicas.

Projeto desenvolvido no âmbito da unidade curricular de **Desenvolvimento Baseado na Web (DBW)**.

---
---

## 🚀 Instalação

### Pré-requisitos
- [Node.js](https://nodejs.org/) versão 18 ou superior
- Conta gratuita no [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) (ou MongoDB local)

### Passos

1. **Clonar o repositório**
   ```bash
   git clone https://github.com/skizzDark1/-DBW-2026-G12-Projeto-Matrioska-de-Palavras---Palavrioska.git
   cd -DBW-2026-G12-Projeto-Matrioska-de-Palavras---Palavrioska
   ```

2. **Instalar dependências**
   ```bash
   npm install
   ```

3. **Configurar variáveis de ambiente**

   Cria um ficheiro `.env` na raiz do projeto com:
   ```env
   MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/<database>
   ```

   Substitui `<user>`, `<password>`, `<cluster>` e `<database>` pelos teus dados do MongoDB Atlas.

4. **Iniciar o servidor**
   ```bash
   node app.js
   ```

   Ou em modo de desenvolvimento (com reload automático):
   ```bash
   npx nodemon app.js
   ```

5. **Abrir no browser**

   Aceder a [http://localhost:3000](http://localhost:3000)

---


## 📋 Funcionalidades

### Modos de jogo
- **Singleplayer** — joga sozinho contra o relógio
- **Multijogador competitivo** — palavras "ficam" com quem as disser primeiro
- **Multijogador clássico** — cada jogador tem a sua lista; podem repetir palavras
- **Treinar** — modo local para praticar, sem registar estatísticas

### Sistema de utilizadores
- Registo e login com sessão persistente
- Avatares personalizados (armazenados em base de dados)
- Sistema de amigos com pesquisa por username
- Perfis públicos/privados configuráveis
- Estatísticas detalhadas (vitórias, palavras válidas, precisão, tempo de jogo, palavra mais longa, etc.)
- Ranking global por pontuação total

### Configurações
- **Privacidade**: perfil público/privado, esconder estatísticas, permitir multijogador
- **Visual**: cor favorita aplicada ao placar (identifica o jogador em multijogador)
- **Jogo**: música, entrada em salas privadas
- **Conta**: alterar email/username/password, eliminar conta

### Outras
- Dicionário Português completo (inclui plurais, conjugações e flexões)
- Interface totalmente responsiva (desktop, tablet, telemóvel)
- Menu hambúrguer em ecrãs pequenos
- Código da sala visível e copiável em multijogador

---

## 🛠️ Stack técnica

| Camada | Tecnologia |
|---|---|
| Runtime | Node.js |
| Backend | Express 5 |
| Tempo real | Socket.IO |
| Base de dados | MongoDB Atlas (via Mongoose) |
| Templates | EJS |
| Sessões | express-session + connect-mongo |
| Imagens | Multer + Sharp |
| Dicionário | words-pt (Universidade do Minho) |
| Hashing | bcrypt |

---

## 📁 Estrutura do projeto

```
Matrioska/
├── app.js                      # Entrada principal (Express + Socket.IO)
├── config/
│   └── db.js                   # Ligação ao MongoDB
├── controllers/                # Lógica de negócio
│   ├── configController.js     # Configurações do utilizador
│   ├── controllerAmigos.js     # Sistema de amigos
│   ├── gametype.js             # Lobbies e tipos de jogo
│   ├── login.js                # Registo e autenticação
│   ├── palavras.js             # Dicionário Português
│   ├── perfilController.js     # Perfis e avatares
│   ├── salas.js                # Lógica multijogador (Socket.IO)
│   └── treinar.js              # API REST do modo Treinar
├── models/
│   └── Users.js                # Schema Mongoose
├── routes/                     # Rotas organizadas por domínio
│   ├── index.js                # Agregador
│   ├── auth.js
│   ├── configuracoes.js
│   ├── jogo.js
│   ├── middleware.js           # requireAuth
│   ├── perfil.js
│   └── treinar.js
├── public/                     # Ficheiros estáticos
│   ├── css/                    # Estilos por página
│   ├── js/                     # Scripts client-side
│   └── img/
├── views/                      # Templates EJS
└── package.json
```

---

## 🎯 Como jogar

1. **Regista-te** ou **faz login**
2. Escolhe **Jogar** → **Singleplayer** ou **Multijogador**
3. Em multijogador, podes:
    - **Criar uma sala privada** (gera um código para partilhar)
    - **Encontrar uma sala pública** (entra numa partida em andamento)
    - **Entrar com código** (juntar-te à sala de um amigo)
4. Durante o jogo, **digita palavras** que possam ser formadas com as letras da palavra principal
5. Pontuação baseada no número de letras de cada palavra válida
6. No fim, as estatísticas são gravadas no teu perfil

---

## 👥 Equipa

Projeto desenvolvido pelo **Grupo 12** da unidade curricular DBW.

---

Protótipo Dev Mode (design)

https://www.figma.com/design/9OgorupO07N778Rrp7Vk94/Matrioska-de-Palavras?node-id=0-1&m=dev&t=zk0AswHxzS1iyvGC-1

link do protótipo

https://www.figma.com/proto/9OgorupO07N778Rrp7Vk94/Matrioska-de-Palavras?node-id=63-3&p=f&t=W7QQxvG0OEYTTCF8-9&scaling=min-zoom&content-scaling=fixed&page-id=0%3A1&starting-point-node-id=63%3A3&show-proto-sidebar=1

Entrega 2 (Front-End)

Nesta entrega o front end está todo feito , incluindo o jogo totalmente funcional Para propósitos de testar , existem dois users para teste, User1 e User2 , cuja a password é 123456. Mais informações sobre os perfis pode ser conferido em models/user.js para iniciar o servidor apenas usar o comando "node app.js" e vai para a porta 3000

O fluxograma sobre o funcionamento está neste link https://drive.google.com/file/d/1Tw7JGf-MeaVYCqyweKIekhpURO7OCI5D/view?usp=sharing

ou pode ser baixado pelo png Diagrama de Sequencias está neste link https://drive.google.com/file/d/1fS-S-0RBwNHUEPSrogF3ZTpxb9uS1tKZ/view?usp=sharing