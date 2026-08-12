# OESIX Gateway — Chat UI

Protótipo da interface de chat que será conectada posteriormente à API própria do OESIX Gateway.

## Estrutura

```text
.
├── index.html
├── css/
│   └── style.css
└── js/
    └── app.js
```

## Estado atual

A interface funciona sem backend. As respostas são simuladas localmente para permitir testar:

- layout;
- rolagem;
- envio de mensagens;
- nova conversa;
- estado de processamento;
- responsividade;
- comportamento de teclado.

## Integração futura

A integração foi isolada no objeto `apiClient` em `js/app.js`.

Quando a API existir, a configuração deverá ser alterada para algo semelhante a:

```js
const CONFIG = Object.freeze({
  api: Object.freeze({
    enabled: true,
    endpoint: "https://SEU-DOMINIO/v1/chat"
  })
});
```

O frontend deverá enviar:

```json
{
  "task": "chat",
  "message": "Olá",
  "conversation_id": "..."
}
```

E espera uma resposta com:

```json
{
  "success": true,
  "request_id": "req_001",
  "response": "Olá! Como posso ajudar?"
}
```

### Segurança

Não coloque uma chave da Gemini ou qualquer segredo de backend no JavaScript do navegador. A interface deve conversar com a sua API; a API é quem conversa com o provedor de IA.

## GitHub Pages

Esta é uma aplicação estática e pode ser publicada diretamente pelo GitHub Pages a partir da raiz do branch `main`.

Consulte as instruções oficiais:
https://docs.github.com/en/pages/quickstart
