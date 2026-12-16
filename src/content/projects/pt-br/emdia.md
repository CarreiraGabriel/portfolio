---
title: EmDia
kind: Aplicativo mobile · finanças do dia a dia
summary: App para organizar as contas da casa — aluguel, luz, internet, cartão — com comprovantes junto de cada pagamento, grupos para quem divide as despesas e uso completo sem cadastro e sem internet.
order: 1
year: "2026"
stack: [React Native, Expo, TypeScript, SQLite, Supabase, Jest]
role: Projeto próprio
links:
  # Versão web (pede login com Google). Quando o app sair na loja, troque pelo link da loja.
  live: https://emdia-two.vercel.app
cover: ../../../assets/projects/emdia-inicio.png
coverAlt: Tela inicial do EmDia com o resumo de dezembro (R$ 2.524,79, 3 de 7 contas pagas), os meses seguintes, o balanço do mês com R$ 3.975,21 sobrando e o grupo Minha Casa com 2 de 5 contas pagas.
frame: device
coverScroll:
  src: ../../../assets/projects/emdia-inicio-longa.png
  bar: ../../../assets/projects/emdia-inicio-barra.png
gallery:
  - src: ../../../assets/projects/emdia-grupos.png
    alt: Tela inicial rolada, com os grupos Minha Casa e Pessoal, o progresso de cada um e a lista de próximos pagamentos com vencimentos e contas que ainda precisam de valor.
    caption: Grupos e próximos pagamentos.
  - src: ../../../assets/projects/emdia-grupo.png
    alt: Página do grupo Minha Casa, com o total de cada mês, a divisão das despesas em partes iguais, o progresso de 2 de 5 contas pagas e os próximos pagamentos.
    caption: Página do grupo, com a divisão das despesas.
  - src: ../../../assets/projects/emdia-balanco.png
    alt: Aba Rendas com o balanço de dezembro — R$ 6.500,00 de entrada, R$ 2.524,79 de saída, R$ 3.975,21 sobrando — e para onde foi o dinheiro.
    caption: Balanço do mês na aba Rendas.
---

## O problema

As contas do mês costumam ficar espalhadas: o boleto no e-mail, o comprovante no app do banco, o combinado de quem paga o quê numa conversa do grupo da casa. O EmDia junta tudo isso num lugar só, com uma proposta simples: cadastrar a conta uma vez, marcar quando pagar e ver o mês se completar.

## O que o app faz

- **Painel do mês** com as contas pendentes e pagas, navegação pelos meses e um carrossel para avançar e voltar.
- **Contas recorrentes, parceladas ou pontuais**, inclusive as de valor que muda todo mês, com o histórico de valores de cada uma.
- **Comprovantes:** foto ou PDF anexado ao pagamento. Do app do banco, basta usar o "Compartilhar" do sistema e escolher o EmDia — o app lê o valor, a data e quem recebeu, sugere a conta e só registra depois da confirmação.
- **Grupos** para quem divide as despesas da casa, com convite de membros. O espaço Pessoal é só de quem o criou.
- **Cartões de crédito:** importação da fatura em CSV ou PDF, com conferência antes de gravar e análise dos gastos por mês.
- **Renda e balanço do mês**, com a divisão das despesas do grupo em partes iguais ou proporcional à renda.
- **Lembretes de vencimento** por notificação.

## Decisões

- **Offline-first e sem cadastro obrigatório.** Tudo funciona sem conta e sem internet: o banco de dados SQLite do aparelho é a fonte de verdade. Ao criar a conta (com o Google), os dados sobem para a nuvem e uma fila de mudanças sincroniza o que for feito offline quando a conexão voltar.
- **Leitura de documentos no próprio aparelho.** Comprovantes e faturas em PDF são interpretados localmente, por regras gerais e sem modelos por banco; o arquivo e o texto lido são descartados depois da importação.
- **Privacidade da renda.** Na divisão proporcional, cada aparelho publica só o total do mês e o servidor devolve apenas os percentuais — os membros veem a parte de cada um, nunca a renda dos outros.
- **Reforço positivo sem virar jogo.** Pagar uma conta tem um retorno visual de "missão cumprida" e o mês completo ganha uma celebração, sem pontos, medalhas ou competição entre membros.
- **Android e web.** O app nativo é para Android; para o iPhone há uma versão web instalável na tela de início, com as mesmas telas e regras.

## Como foi construído

O desenvolvimento seguiu um processo orientado a especificação: cada funcionalidade nasceu de uma especificação própria — são 27 até aqui — com as decisões de produto registradas, revistas depois do teste no aparelho e cobertas por testes automatizados de unidade, integração e aceitação, mais de 300 arquivos no total.
