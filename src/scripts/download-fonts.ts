import fs from 'node:fs';
import path from 'node:path';

const CSS_FILE = path.join(process.cwd(), 'src/styles/fonts.css');
const EXPECTED_CSS = '/* Blade: Bricolage Grotesque (osie wght, wdth, opsz) na nagłówki i wordmark, Figtree na treść, z pakietów, bez zapytań do sieci. */\n@import "@fontsource-variable/bricolage-grotesque/standard.css";\n@import "@fontsource-variable/figtree";\n';

// Fonts are installed with the project so production builds stay deterministic
// and do not depend on a network request or a mutable external stylesheet.
if (!fs.existsSync(CSS_FILE) || fs.readFileSync(CSS_FILE, 'utf8') !== EXPECTED_CSS) {
  fs.writeFileSync(CSS_FILE, EXPECTED_CSS);
}

console.log('Font setup verified: @fontsource-variable/bricolage-grotesque, @fontsource-variable/figtree.');
