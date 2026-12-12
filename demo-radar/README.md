# Radar de oportunidades

Demonstração local de uma fila de revisão para vagas e freelas. A [especificação da skill](../skills/automacao-candidaturas/SKILL.md) descreve um sistema maior; esta entrega implementa somente a triagem manual, sem depender de autenticação ou de serviços externos.

## Experimentar

1. Abra `demo/index.html` no navegador ou use a versão HTML em arquivo único do pacote.
2. Confira o exemplo fictício ou cole uma lista JSON usando os campos descritos na página.
3. Use **Triar lista** e filtre por **Priorizar**, **Verificar** ou **Não priorizar**.
4. Baixe **CSV da fila** para exportar todos os resultados, mesmo se houver um filtro de tela.

A demo marca casos de localização ou escolaridade incertas, palavras-chave de escopo amplo em freelas e exigência de inglês. Remove duplicatas pelo mesmo link normalizado; não identifica o mesmo anúncio republicado sob URLs diferentes. Os avisos são baseados no texto fornecido e não substituem a leitura da fonte. A lista não sai do navegador; só digite anúncios públicos sem dados pessoais. A exportação remove rastreadores comuns e trata fórmulas em texto.

Não consulta LinkedIn, Gupy ou 99Freelas, não envia candidaturas nem mensagens e não modifica a planilha em uso. O exemplo não comprova uma integração em produção. Nada muda nas automações agendadas.

## Verificar regras e interface

```sh
node --test testes/*.test.js
```

Node.js 20 ou mais recente, sem instalação de dependências. Os testes de interação usam um DOM simulado; não substituem uma inspeção visual no navegador.

## Integrar no repositório

Copie a pasta `demo-radar/` para a raiz de `Agente-aut-nomo-de-RH-para-monitorar-vagas-no-linkdin`. O nome e os arquivos não se sobrepõem ao conteúdo existente. Mantenha a skill e a referência do plano intactas.
