# DevRadar

![React](https://img.shields.io/badge/React-19-20253a?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-3178c6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-7041e8?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-0e7490?logo=tailwindcss&logoColor=white)

Qual dos seus projetos recebeu mais estrelas? Que linguagem aparece em mais repositórios? O DevRadar reúne essas respostas em um painel em português e gera um cartão para o seu README.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/noturno.png">
  <img src="docs/painel.png" alt="Painel do DevRadar com o perfil público de Rafaella Ballerini, uma paisagem em pixel art, as linguagens e os cinco repositórios com mais estrelas.">
</picture>

[Ver no celular](docs/celular.png) · [Comparação lado a lado](docs/comparacao.png) · [Tema noturno](docs/noturno.png)

## Experimente

Com Node.js 24 e npm, abra a pasta do projeto e rode:

```sh
npm ci
npm run dev
```

Abra o endereço que aparecer no terminal. A consulta é pública e funciona sem token.

1. Pressione **/** e digite seu @ ou cole o link de um perfil do GitHub.
2. Abra **Ver todos** para filtrar projetos por nome ou linguagem. A ordenação por último push ajuda a encontrar o que mudou recentemente.
3. Em **Comparar**, escolha outra pessoa ou experimente o perfil sugerido. Clique na foto para explorar um dos perfis.
4. Use o marcador para guardar seus favoritos e a lua para ver a paisagem à noite.

## Um cartão para o seu perfil

Em **Compartilhar perfil**, escolha **Baixar cartão em PNG**. O navegador desenha o cartão em 1200 × 540 pixels com o tema atual. A imagem registra aquele momento. Para atualizar os números, gere outra.

![Exemplo de cartão do DevRadar no tema escuro](docs/cartao.png)

Para usá-lo no GitHub, salve a imagem como `devradar.png` ao lado do seu README e inclua esta linha:

```md
![Meu perfil no DevRadar](./devradar.png)
```

## O que os números dizem

- **Linguagens.** Cada repositório com linguagem identificada vale um voto para a linguagem principal indicada pelo GitHub. Se 3 de 10 usam Python e outros 2 não têm linguagem, a fatia de Python é 3/8, ou 37,5%. O botão de informações abre a lista completa.
- **Estrelas e forks.** São somas dos repositórios públicos analisados, inclusive projetos arquivados e forks da conta. O ranking desempata por forks e depois pelo nome.
- **Conquistas.** São seis distintivos próprios, com critérios em [stats.ts](src/stats.ts). Pessoas com projetos privados podem ter muito trabalho que não aparece aqui. A comparação descreve a atividade pública e não mede habilidade.

## Dados e privacidade

O navegador consulta a [API REST do GitHub](https://docs.github.com/pt/rest/users/users) e carrega as fotos pelo serviço de avatares do GitHub. Guarda em memória até 15 resultados por cinco minutos. Tema, perfis salvos e as cinco últimas buscas bem-sucedidas ficam no armazenamento local do navegador. O histórico pode ser apagado no campo de busca.

A [cota sem autenticação](https://docs.github.com/pt/rest/using-the-rest-api/rate-limits-for-the-rest-api) geralmente é de 60 requisições por hora por IP. Uma busca usa uma consulta de perfil e mais uma por página de até 100 repositórios. A análise considera os primeiros 1.000 retornados e sinaliza resultados parciais. O contador de repositórios vem do perfil e indica o total público.

Os perfis de exemplo, [@rafaballerini](https://github.com/rafaballerini) e [@diego3g](https://github.com/diego3g), incluem cópias estáticas de campos públicos em [src/data](src/data). O painel tenta atualizá-las ao abrir e avisa quando precisa usar a cópia por falha na consulta. As fotos continuam dependendo de conexão.

## Desenvolvimento

| Comando | Para que serve |
| --- | --- |
| `npm test` | Testa cálculos, validação de usuários, paginação, cache e erros com Vitest |
| `npm run build` | Verifica os tipos e gera a versão de produção em `dist/` |
| `npm run preview` | Serve a versão compilada localmente |
| `npx playwright install chromium` | Instala o navegador dos testes de interface |
| `npm run test:e2e` | Executa os fluxos em desktop e celular depois do build |
| `node scripts/landscape.mjs` | Redesenha as paisagens em pixel art a partir do código |

Os testes usam dados locais para não consumir a cota do GitHub. O [workflow de integração contínua](.github/workflows/ci.yml) roda em pushes e pull requests.

O painel usa React com TypeScript, Tailwind CSS e Recharts. Os ícones de interface vêm do Lucide. As fontes Inter e Manrope são servidas pelo próprio site via Fontsource. O gráfico é carregado separadamente do restante do painel.

## Publicar na Vercel

Importe o repositório na Vercel, selecione **Vite** e mantenha o comando `npm run build` e a pasta de saída `dist`. Não há variáveis de ambiente obrigatórias. O endereço de um perfil usa `?perfil=usuario`, então a página abre diretamente sem regras de redirecionamento.
