// Export the app's JSX layouts as static drawing instructions for the browser.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const app = path.resolve(process.argv[2] ?? '../matsuri/matsuru-app');
const base = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const appRequire = createRequire(path.join(app, 'package.json'));
const ts = appRequire('typescript');
const sharp = createRequire(import.meta.url)('sharp');
const fragment = Symbol('fragment');
const designDir = path.join(base, 'public', 'img', 'experience');
const cardDir = path.join(base, 'public', 'data', 'experience');

function node(type, props, ...children) {
  const items = children.flat(Infinity).filter(value => value != null && typeof value !== 'boolean');
  if (type === fragment) return items;
  const { key, shape, jacket, ...data } = props ?? {};
  if (shape) data.path = shape(data.w, data.h);
  return { type, ...data, ...(items.length ? { children: items } : {}) };
}

async function load(file, dependencies = {}) {
  const input = await readFile(path.join(app, 'src', file), 'utf8');
  const { outputText } = ts.transpileModule(input, {
    fileName: file,
    compilerOptions: {
      target: ts.ScriptTarget.ES2020,
      module: ts.ModuleKind.CommonJS,
      jsx: ts.JsxEmit.React,
      jsxFactory: 'node',
      jsxFragmentFactory: 'fragment'
    }
  });
  const module = { exports: {} };
  const resolveImport = name => {
    if (dependencies[name]) return dependencies[name];
    if (name.startsWith('../assets/themes/')) return name.slice('../assets/'.length);
    throw new Error(`Unsupported import in ${file}: ${name}`);
  };
  // The input is the matsuru app checkout passed on the command line.
  new Function('module', 'exports', 'require', 'node', 'fragment', outputText)(
    module, module.exports, resolveImport, node, fragment
  );
  return module.exports;
}

const kit = Object.fromEntries(
  'Barcode Box Cheki Corners Cover Figure Group Heading Img Line Photo Play Prints Stage Stripes Tag Tap Txt Wave'
    .split(' ').map(type => [type, type])
);
Object.assign(kit, {
  SERIF: 'serif', ITALIC: 'italic', HEAVY: 'heavy', BOLD: 'bold', MIN: 'mincho',
  oval: (w, h) => `M0 ${h / 2} A${w / 2} ${h / 2} 0 1 1 ${w} ${h / 2} A${w / 2} ${h / 2} 0 1 1 0 ${h / 2} Z`
});

const themeAssets = await load('themeAssets.ts');
const { CONCEPTS, LAYOUTS, PALETTES } = await load('designs.ts');
const deps = {
  './kit': kit, './content': { NO_FAVORITE: '写真を追加' }, '../../themeAssets': themeAssets,
  '../../i18n': { t: text => text, unit: () => '円' }
};
const { Grid } = await load('home/designs/Grid.tsx', deps);
const heroes = {
  ...await load('home/designs/HeroesA.tsx', deps), ...await load('home/designs/HeroesB.tsx', deps)
};
const c = {
  name: '{name}', favorite: '{favorite}', cheki: '{cheki}', shown: [], chekiCount: '{chekiCount}',
  artist: '{artist}', service: '{service}', hours: '0', money: '0', lives: '0'
};
const artwork = { title: '{songTitle}' };
const allAssets = new Set();

function collectAssets(node, assets) {
  for (const item of [node].flat(Infinity)) {
    if (!item || typeof item !== 'object') continue;
    for (const asset of [item.img, item.texture, item.frame]) if (asset) assets.add(asset);
    if (item.type === 'Prints') assets.add(item.frame.replace('-tall', ''));
    if (item.children) collectAssets(item.children, assets);
  }
}

await mkdir(cardDir, { recursive: true });
for (const [concept] of CONCEPTS) {
  for (const [layout] of LAYOUTS) {
    const key = `${concept}-${layout}`;
    const hero = heroes[concept[0].toUpperCase() + concept.slice(1) + 'Hero'];
    const draw = content => layout === 'grid' ? Grid({ concept, c: content }) : hero({ c: content });
    const scenes = { empty: draw(c), music: draw({ ...c, jacket: artwork }) };
    const { bg, chrome, decos } = PALETTES[key];
    const background = `${concept}/bg-${layout}`;
    const assets = new Set([background, ...decos.map(deco => deco.img)]);
    collectAssets(Object.values(scenes), assets);
    assets.forEach(asset => allAssets.add(asset));
    const imageInfo = Object.fromEntries([...assets].map(asset => [asset, {
      ratio: themeAssets.RATIO[asset], window: themeAssets.WINDOW[asset]
    }]));
    const payload = { bg, background, chrome, decos, scenes, imageInfo };
    await writeFile(path.join(cardDir, key + '.json'), JSON.stringify(payload) + '\n');
  }
}

for (const asset of allAssets) {
  const source = themeAssets.IMG[asset];
  if (!source) throw new Error(`Missing app asset: ${asset}`);
  const destination = path.join(designDir, asset + '.webp');
  await mkdir(path.dirname(destination), { recursive: true });
  await sharp(path.join(app, 'assets', source))
    .resize({ width: 1080, height: 1920, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 85 }).toFile(destination);
}
await sharp(path.join(app, 'assets', 'mark.png')).webp({ lossless: true }).toFile(path.join(designDir, 'mark.webp'));
console.log(`Exported 16 home layouts and ${allAssets.size} app assets.`);
