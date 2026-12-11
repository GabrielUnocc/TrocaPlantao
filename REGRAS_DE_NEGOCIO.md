# TrocaPlantão — Regras de Negócio

Aplicativo para **colaboradores** trocarem plantões entre si e para o **gestor** da área
aprovar essas trocas e acompanhar a escala.

## Perfis

| Perfil | O que faz |
|---|---|
| Colaborador | Publica um plantão que não pode cumprir, aceita plantões de colegas, cancela trocas |
| Gestor | Analisa as trocas aceitas: aprova, aprova com ressalvas ou reprova; vê o dashboard; monta e ajusta a escala |

## Ciclo de vida de uma troca

```
                 colaborador aceita              gestor decide
  ┌─────────┐  ───────────────────▶  ┌────────────────────┐  ──▶  APROVADA
  │ ABERTA  │                        │ AGUARDANDO GESTOR  │  ──▶  APROVADA COM RESSALVAS
  └─────────┘  ◀───────────────────  └────────────────────┘  ──▶  REPROVADA
       │        quem aceitou desiste            │
       │                                        │
       └──────── solicitante cancela ───────────┴──▶  CANCELADA
```

## Regras

### Colaborador
1. **RN01 — Solicitar troca:** o colaborador escolhe um dos **seus** plantões futuros e publica
   a troca (observação opcional). A troca nasce com status **Aberta**.
2. **RN02 — Uma troca por plantão:** não é possível abrir duas trocas ativas para o mesmo plantão.
3. **RN03 — Ver trocas disponíveis:** o colaborador vê as trocas **Abertas** de colegas da
   mesma equipe (nunca as próprias).
4. **RN04 — Aceitar troca:** ao aceitar, o colaborador assume o plantão, desde que respeite as
   regras de jornada (RN16 a RN18). O app mostra o motivo quando ele não pode cobrir.
   A troca passa para **Aguardando gestor**.
5. **RN05 — Cancelar (solicitante):** o solicitante pode cancelar enquanto a troca estiver
   **Aberta** ou **Aguardando gestor**. A troca vai para **Cancelada**.
6. **RN06 — Desistir (quem aceitou):** quem aceitou pode desistir enquanto a troca estiver
   **Aguardando gestor**. A troca volta a ficar **Aberta** para outros colegas.
7. **RN07 — Depois da decisão do gestor** a troca não pode mais ser cancelada pelo colaborador.

### Gestor
8. **RN08 — Fila de aprovação:** o gestor vê as trocas **Aguardando gestor** e o histórico das demais.
9. **RN09 — Aprovar:** a troca vai para **Aprovada** e a escala é atualizada: o plantão passa
   a ser de quem aceitou. As regras de jornada são conferidas **de novo** na aprovação, porque a
   escala pode ter mudado depois do aceite; o gestor vê o aviso antes de decidir.
10. **RN10 — Aprovar com ressalvas:** igual à aprovação, mas o gestor **precisa** escrever a ressalva,
    que fica visível para os dois colaboradores.
11. **RN11 — Reprovar:** a troca vai para **Reprovada**; o motivo é **opcional**. A escala não muda.
12. **RN12 — Registro:** toda ação (criação, aceite, desistência, cancelamento, decisão) fica no
    **histórico** da troca, com data, hora e autor.
13. **RN13 — Dashboard:** totais por status, taxa de aprovação, trocas por equipe e as trocas
    pendentes mais próximas da data do plantão.
14. **RN14 — Escala do dia:** o gestor escolhe uma data e vê quem trabalha nela, por turno,
    já considerando as trocas aprovadas.

### Escala e jornada de trabalho
15. **RN15 — Escala 12x36 automática:** cada colaborador trabalha 12 horas e folga 36 (dias
    alternados), sempre no mesmo turno (diurno 07:00–19:00 ou noturno 19:00–07:00). O servidor
    mantém a escala gerada até 30 dias à frente e quem se cadastra já recebe a sua a partir do dia
    seguinte. Um plantão que o gestor removeu não é recriado.
16. **RN16 — Um plantão por dia:** ninguém pode ter dois plantões na mesma data.
17. **RN17 — Descanso entre jornadas:** no mínimo **11 horas** entre o fim de um plantão e o início
    do próximo (CLT, art. 66). Isso impede "emendar" um plantão no outro.
18. **RN18 — Limite semanal:** no máximo **5 plantões (60 horas)** em quaisquer 7 dias seguidos.
19. **RN19 — Gestor escala:** o gestor escolhe data, turno e colaborador. O app lista quem pode
    trabalhar e mostra o motivo de quem não pode. Não é possível escalar em turno que já começou
    nem com mais de 90 dias de antecedência.
20. **RN20 — Gestor remove da escala:** só plantões que ainda não começaram e que não têm troca em
    andamento (a troca precisa ser decidida antes).
21. **RN21 — Registro da escala:** toda inclusão e remoção feita pelo gestor fica registrada com data,
    hora, autor e motivo.

As regras RN16 a RN18 valem para **todo** caminho que coloca alguém em um plantão: geração automática,
gestor escalando, colaborador aceitando troca e gestor aprovando troca.

## Onde cada regra está no código

- Backend (as regras são validadas no servidor): [`backend/server.js`](backend/server.js)
- Regras de jornada (RN16 a RN18): [`backend/jornada.js`](backend/jornada.js)
- App: [`TrocaPlantaoExpo/`](TrocaPlantaoExpo/), com as chamadas de API em `services/`
