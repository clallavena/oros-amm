// Lancer : node --test src/lib/combobox.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { correspond } from "./combobox.ts";

test("filtre insensible à la casse et aux accents", () => {
  assert.ok(correspond("Le Trélod", "Bauges", "trelod"));
  assert.ok(correspond("Le Trelod", "Bauges", "TRÉLOD"));
});

test("le nom du groupe fait correspondre toutes ses sorties", () => {
  assert.ok(correspond("Le Trélod", "Massif des Bauges", "bauges"));
});

test("saisie vide = tout afficher, saisie absente = rien", () => {
  assert.ok(correspond("Sortie scolaire", "Groupes", ""));
  assert.ok(!correspond("Sortie scolaire", "Groupes", "bivouac"));
});
