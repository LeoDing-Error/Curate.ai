import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, '..');
const substitutesPath = path.join(repoRoot, 'src/data/ingredientSubstitutes.json');

const expectedIngredients = [
  'Oat Milk',
  'Chai Tea Powder',
  'Espresso',
  'Vanilla Syrup',
  'Honey',
  'Maple Syrup',
  'Brown Sugar',
  'Sugar',
  'Cinnamon',
  'Cinnamon Stick',
  'Cardamom',
  'Cold Brew',
  'Coarse Ground Coffee',
  'Medium Ground Coffee',
  'Fine Ground Coffee',
  'Ethiopian Coffee Beans',
  'Light Roast Coffee Beans',
  'Vietnamese Ground Coffee',
  'Matcha Powder',
  'Hojicha Powder',
  'Black Tea Bags',
  'Earl Grey Tea',
  'Green Tea Bags',
  'Genmaicha Tea',
  'Rooibos Tea',
  'Thai Tea Leaves',
  'Cocoa Powder',
  'Caramel Sauce',
  'Lavender Syrup',
  'Simple Syrup',
  'Fresh Mint',
  'Orange Peel',
  'Lime Slice',
  'Sea Salt',
  'Tonic Water',
];

const excludedIngredients = [
  'Ice',
  'Hot Water',
  'Cold Water',
  'Filtered Water',
  'Water',
];

function readSubstitutes() {
  return JSON.parse(fs.readFileSync(substitutesPath, 'utf8'));
}

test('shared substitute dataset covers the targeted recipe ingredients', () => {
  const substitutes = readSubstitutes();

  expectedIngredients.forEach((name) => {
    assert.ok(Array.isArray(substitutes[name]), `${name} should have substitute options`);
    assert.ok(substitutes[name].length > 0, `${name} should not have an empty substitute list`);
  });
});

test('low-value water and ice substitutes are intentionally excluded', () => {
  const substitutes = readSubstitutes();

  excludedIngredients.forEach((name) => {
    assert.equal(substitutes[name], undefined, `${name} should not have substitutes`);
  });
});

test('existing oat milk and chai options remain unchanged', () => {
  const substitutes = readSubstitutes();

  assert.deepEqual(
    substitutes['Oat Milk'].map((option) => option.name),
    ['Almond Milk', '2% Milk', 'Coconut Milk', 'Soy Milk']
  );
  assert.deepEqual(
    substitutes['Chai Tea Powder'].map((option) => option.name),
    ['Chai Tea Bags', 'Masala Spice Mix']
  );
});

test('each substitute option has the UI fields needed by the substitute modal', () => {
  const substitutes = readSubstitutes();

  Object.entries(substitutes).forEach(([ingredientName, options]) => {
    assert.ok(Array.isArray(options), `${ingredientName} should map to an array`);

    options.forEach((option) => {
      assert.equal(typeof option.name, 'string', `${ingredientName} option should have a name`);
      assert.equal(typeof option.description, 'string', `${option.name} should have a description`);
      assert.equal(typeof option.match, 'string', `${option.name} should have a match label`);
      assert.match(option.color, /^#[0-9a-f]{6}$/i, `${option.name} should have a badge color`);
    });
  });
});
