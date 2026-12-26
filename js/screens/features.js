// Funktionen und Ideen: was die App kann, häufige Fragen, was noch kommen könnte. Inhalte in js/features.js
import { $, icon } from '../ui.js';
import { APP_NAME } from '../device.js';
import { back } from '../router.js';
import { FEATURES, IDEAS, NEWS, QUESTIONS } from '../features.js';

const list = items => `<ul>${items.map(item => `<li>${item}</li>`).join('')}</ul>`;
const fold = (title, content, symbol = '') => `<details class="fold"><summary class="row">${symbol && icon(symbol)}<span>${title}</span>${icon('next')}</summary><div class="fold-text">${content}</div></details>`;

export function features(root) {
  root.innerHTML = `
  <header class="topbar">
    <button class="round" id="back" aria-label="Zurück">${icon('back')}</button>
    <h1>Funktionen</h1>
  </header>
  <div class="settings features">
    <h2>Was ist neu?</h2>
    <div class="panel news">${NEWS.slice(0, 3).map(({ version, items }) => `<h3>Version ${version}</h3>${list(items)}`).join('')}</div>

    <h2>Was ${APP_NAME} kann</h2>
    <div class="panel">${FEATURES.map(({ icon: symbol, title, items, link: [path, label] }) =>
      fold(title, `${list(items)}<a class="fold-link" href="#/${path}">${label}</a>`, symbol)).join('')}</div>

    <h2>Häufige Fragen</h2>
    <div class="panel">${QUESTIONS.map(([question, answer]) => fold(question, `<p>${answer}</p>`)).join('')}</div>

    <h2>Ideen für später</h2>
    <div class="panel">${IDEAS.map(([title, text]) => `<div class="row"><span>${title}<small>${text}</small></span></div>`).join('')}</div>
    <p class="credit">Noch nicht eingebaut. Was zuerst kommt, kann sich ändern.</p>
  </div>`;
  $('back').onclick = () => back('einstellungen');
}
