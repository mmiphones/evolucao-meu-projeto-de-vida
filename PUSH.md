# Publicar no GitHub (quando quiser)

O repositório local já está criado e com o primeiro commit. Não foi publicado porque não há nenhuma conta GitHub conectada nesta máquina — e não vou pedir senha em chat.

Para publicar:
1. No GitHub, crie um repositório privado chamado `evolucao-meu-projeto-de-vida` (não marque "Add a README").
2. No terminal, dentro desta pasta `repo/`:
   git remote add origin https://github.com/SEU-USUARIO/evolucao-meu-projeto-de-vida.git
   git branch -M main
   git push -u origin main
3. Autentique com `gh auth login` ou com um Personal Access Token (nunca cole o token em arquivos do repo).

Nota: o frontend do app vive no Muse (artefato `evolucao`); este repo versiona o backend Apps Script (Code.gs + Code-v2.gs) e a documentação (README.md).
