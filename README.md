# My Little Kitchen

A cooking site for a beginner moving to Sweden: recipes, lessons, a fridge, timers, a shopping list and Swedish food words.
Plain HTML, CSS and JavaScript. Nothing to install: open `index.html`.

| Change this | In this file |
|---|---|
| Ingredients, tools, Swedish words | `data/items.js` |
| Recipes | `data/recipes.js` |
| Lessons | `data/lessons.js` |
| Kitchen groups and package drawings | `DATA.sections` and `DATA.packs` in `data/items.js` |
| How long food keeps (place, unopened, opened, frozen) | `DATA.keep` in `data/items.js` |
| Look | `css/style.css` |
| Pictures | `tools/art.js`, then run `node tools/build-art.js` (needs Node, and Edge or Chrome) |
| Where personal data is saved | `js/store.js` (browser storage) |
| Sync between laptop and phone (a secret gist on your GitHub account) | `js/sync.js` |
| Block editor and the `#` picker | `js/editor.js` |
| Your own pictures and videos (saved in the browser) | `js/media.js` |

A new item needs a drawing with the same id in `tools/art-more.js`. Then run `node tools/build-art.js --new`, and add it to a group in `DATA.sections`.

## Put it online with GitHub Pages
1. Create a public repository and push this folder.
2. In the repository, open Settings, then Pages. Choose "Deploy from a branch", `main`, `/ (root)`.
3. Open the address on your phone and choose "Add to Home screen". After the first visit it also works offline.

Fonts: Shantell Sans and Atkinson Hyperlegible Next, both under the SIL Open Font License.
