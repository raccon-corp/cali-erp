# LEP - 600

Sistema para apontamento de produção, emissão de etiquetas de rastreabilidade e gestão de indicadores de produção.

## Pré-requisitos

### Node.js 22 LTS

Baixe e instale a versão **22 LTS** pelo site oficial: https://nodejs.org/

Verifique a instalação:

```bash
node -v
```

A saída deve ser `v22.x`.

O `npm` é instalado junto com o Node.js. Verifique:

```bash
npm -v
```

## Instalar dependências

```bash
npm install
```

## Rodar a aplicação

### Desenvolvimento (Vite)

```bash
npm run dev
```

Acesse http://localhost:5173.

### Produção (build + Fastify)

```bash
npm run build
npm run server
```

Acesse https://localhost:3000. Requisições em HTTP são redirecionadas automaticamente para HTTPS.

Variáveis de ambiente disponíveis:

| Variável     | Padrão          | Descrição                                                        |
| ------------ | --------------- | ---------------------------------------------------------------- |
| `HTTPS_PORT` | `PORT` ou `3000`| Porta do servidor HTTPS                                          |
| `HTTP_PORT`  | `80`            | Porta do servidor HTTP que redireciona para HTTPS                |
| `CERTS_DIR`  | `./certs`       | Diretório contendo `cert.pem` e `key.pem`                        |

> O certificado é autoassinado. Confie nele nas máquinas clientes para evitar
> alertas do navegador e permitir a instalação da PWA. Em sistemas operacionais
> que exigem privilégio para portas abaixo de `1024`, configure `HTTP_PORT` e/ou
> `HTTPS_PORT` para portas alternativas.
