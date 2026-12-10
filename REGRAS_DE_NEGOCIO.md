# TrocaPlantão — Regras de Negócio

Aplicativo para **colaboradores** trocarem plantões entre si e para o **gestor** da área
aprovar essas trocas e acompanhar a escala.

## Perfis

| Perfil | O que faz |
|---|---|
| Colaborador | Publica um plantão que não pode cumprir, aceita plantões de colegas, cancela trocas |
| Gestor | Analisa as trocas aceitas: aprova, aprova com ressalvas ou reprova; vê dashboard e a escala do dia |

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
4. **RN04 — Aceitar troca:** ao aceitar, o colaborador assume o plantão. Não pode aceitar se já
   estiver escalado no mesmo dia. A troca passa para **Aguardando gestor**.
5. **RN05 — Cancelar (solicitante):** o solicitante pode cancelar enquanto a troca estiver
   **Aberta** ou **Aguardando gestor**. A troca vai para **Cancelada**.
6. **RN06 — Desistir (quem aceitou):** quem aceitou pode desistir enquanto a troca estiver
   **Aguardando gestor**. A troca volta a ficar **Aberta** para outros colegas.
7. **RN07 — Depois da decisão do gestor** a troca não pode mais ser cancelada pelo colaborador.

### Gestor
8. **RN08 — Fila de aprovação:** o gestor vê as trocas **Aguardando gestor** e o histórico das demais.
9. **RN09 — Aprovar:** a troca vai para **Aprovada** e a escala é atualizada: o plantão passa
   a ser de quem aceitou.
10. **RN10 — Aprovar com ressalvas:** igual à aprovação, mas o gestor **precisa** escrever a ressalva,
    que fica visível para os dois colaboradores.
11. **RN11 — Reprovar:** a troca vai para **Reprovada**; o motivo é **opcional**. A escala não muda.
12. **RN12 — Registro:** toda ação (criação, aceite, desistência, cancelamento, decisão) fica no
    **histórico** da troca, com data, hora e autor.
13. **RN13 — Dashboard:** totais por status, taxa de aprovação, trocas por equipe e as trocas
    pendentes mais próximas da data do plantão.
14. **RN14 — Escala do dia:** o gestor escolhe uma data e vê quem trabalha nela, por turno,
    já considerando as trocas aprovadas.

## Onde cada regra está no código

- Backend (as regras são validadas no servidor): [`backend/server.js`](backend/server.js)
- App: [`TrocaPlantaoExpo/`](TrocaPlantaoExpo/), com as chamadas de API em `services/`
