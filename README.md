# portfólio
portfólio básico feito com HTML, CSS e JavaScript, sem dependências de instalação. Experiências, projetos, formação e competências são gerados a partir de [`data.json`](./data.json). As imagens SVG em `assets/` são capas locais de exemplo.

## executar localmente
como o navegador busca `data.json`, tem que abrir o site por um servidor HTTP local
dá pra fazer com python, na pasta do projeto, executar:

```bash
python3 -m http.server 8000
```

e acessar a porta 8000 do localhost <http://localhost:8000>.

## personalizar
tudo está no `data.json` para substituir nome, cargo, resumo, áreas de atuação (`person.highlights`), localização, e-mail, links, competências, experiências, projetos e formação. Cada projeto pode ser marcado com `"featured": true` para ganhar destaque; inclua `role`, `period` e `outcome` para mostrar seu papel, período e principal resultado no início do estudo de caso. Projetos também têm imagem, links de demonstração e repositório, objetivos, tecnologias, decisões, APIs, fluxos e casos de uso. A página `projeto.html?slug=...` monta o estudo de caso automaticamente.

Para incluir um projeto, copie um item de `projects`, escolha um `slug` único e adicione sua imagem em `assets/`. As categorias disponíveis para o filtro são criadas automaticamente a partir dos projetos. Atualize os campos de demonstração e repositório com os links reais do projeto.
