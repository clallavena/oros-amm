/*
 * Combobox « liste filtrable » qui améliore un <select> existant.
 * Pattern : WAI-ARIA APG, « Editable Combobox With List Autocomplete »
 * https://www.w3.org/WAI/ARIA/apg/patterns/combobox/examples/combobox-autocomplete-list/
 *
 * Le <select> reste dans la page, masqué : c'est lui qui est envoyé avec le
 * formulaire et lui que lit le reste du code (value, dataset, événement change).
 * Sans JS, le <select> s'affiche normalement.
 */

/* « Bauges », « bauges » et « baugés » doivent se trouver mutuellement. */
const normaliser = (texte: string) =>
  texte.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();

/* Une option correspond si la saisie est dans son texte ou dans celui de son groupe. */
export const correspond = (texte: string, groupe: string, saisie: string) => {
  const s = normaliser(saisie);
  return normaliser(texte).includes(s) || normaliser(groupe).includes(s);
};

export function ameliorerSelect(select: HTMLSelectElement) {
  const id = select.id;
  const label = document.querySelector<HTMLLabelElement>(`label[for="${id}"]`);

  const input = document.createElement("input");
  input.type = "text";
  input.id = `${id}-combobox`;
  input.className = select.className;
  input.setAttribute("role", "combobox");
  input.setAttribute("aria-autocomplete", "list");
  input.setAttribute("aria-expanded", "false");
  input.setAttribute("aria-controls", `${id}-listbox`);
  input.autocomplete = "off";
  input.placeholder = "Tapez pour filtrer…";

  const listbox = document.createElement("div");
  listbox.id = `${id}-listbox`;
  listbox.setAttribute("role", "listbox");
  if (label) listbox.setAttribute("aria-label", label.textContent?.trim() ?? "");
  listbox.className =
    "absolute z-20 mt-1 max-h-72 w-full overflow-y-auto rounded-xl border border-border-strong bg-white pb-1 shadow-lg";
  listbox.hidden = true;

  /* Pas de role="option" : un lecteur d'écran ne doit pas le proposer comme choix. */
  const vide = document.createElement("p");
  vide.className = "px-4 py-2 text-sm text-text-muted";
  vide.textContent = "Aucune sortie ne correspond.";
  vide.hidden = true;

  /* Annonce le nombre de résultats pendant la saisie (comme accessible-autocomplete de GOV.UK). */
  const statut = document.createElement("p");
  statut.className = "sr-only";
  statut.setAttribute("aria-live", "polite");

  /* ---------- Construction de la liste depuis les <option>/<optgroup> ---------- */
  type Item = { el: HTMLElement; option: HTMLOptionElement; groupe: string };
  const items: Item[] = [];
  const groupes: { el: HTMLElement; items: Item[] }[] = [];

  const creerOption = (option: HTMLOptionElement, groupe: string) => {
    const el = document.createElement("div");
    el.id = `${id}-opt-${items.length}`;
    el.setAttribute("role", "option");
    el.setAttribute("aria-selected", "false");
    el.textContent = option.text;
    // Retrait des options d'un groupe : la hiérarchie se lit d'un coup d'œil.
    // scroll-mt : au clavier, l'option active ne passe pas sous le titre collant.
    el.className = `cursor-pointer scroll-mt-9 py-2 ${groupe ? "pl-7 pr-4" : "px-4"} text-text hover:bg-background aria-selected:bg-primary aria-selected:text-white`;
    const item = { el, option, groupe };
    items.push(item);
    return item;
  };

  for (const enfant of Array.from(select.children)) {
    if (enfant instanceof HTMLOptionElement) {
      listbox.append(creerOption(enfant, "").el);
    } else if (enfant instanceof HTMLOptGroupElement) {
      // Groupe ARIA nommé par son intitulé : l'APG le prévoit dans une listbox.
      const groupe = document.createElement("div");
      groupe.setAttribute("role", "group");
      const titre = document.createElement("div");
      titre.id = `${id}-grp-${groupes.length}`;
      titre.setAttribute("role", "presentation");
      // sticky : en faisant défiler, on voit toujours dans quelle catégorie on est.
      titre.className =
        "sticky top-0 border-t border-border bg-forest-100 px-4 py-2 text-xs font-bold uppercase tracking-wider text-primary";
      titre.textContent = enfant.label;
      groupe.setAttribute("aria-labelledby", titre.id);
      groupe.append(titre);
      const itemsDuGroupe = Array.from(enfant.children)
        .filter((o): o is HTMLOptionElement => o instanceof HTMLOptionElement)
        .map((o) => creerOption(o, enfant.label));
      groupe.append(...itemsDuGroupe.map((i) => i.el));
      groupes.push({ el: groupe, items: itemsDuGroupe });
      listbox.append(groupe);
    }
  }
  listbox.append(vide);

  /* ---------- État ---------- */
  let actif: Item | null = null;
  const visibles = () => items.filter((i) => !i.el.hidden);

  const ouvrir = () => {
    listbox.hidden = false;
    input.setAttribute("aria-expanded", "true");
  };

  const fermer = () => {
    listbox.hidden = true;
    input.setAttribute("aria-expanded", "false");
    activer(null);
  };

  /* Option « en surbrillance » : le focus reste dans le champ, aria-activedescendant
     indique au lecteur d'écran quelle option est visée (APG). */
  const activer = (item: Item | null) => {
    actif?.el.setAttribute("aria-selected", "false");
    actif = item;
    if (item) {
      item.el.setAttribute("aria-selected", "true");
      input.setAttribute("aria-activedescendant", item.el.id);
      item.el.scrollIntoView({ block: "nearest" });
    } else {
      input.removeAttribute("aria-activedescendant");
    }
  };

  const filtrer = (saisie: string) => {
    for (const i of items) i.el.hidden = !correspond(i.option.text, i.groupe, saisie);
    for (const g of groupes) g.el.hidden = g.items.every((i) => i.el.hidden);
    const n = visibles().length;
    vide.hidden = n > 0;
    statut.textContent = n === 0 ? "Aucun résultat." : `${n} résultat${n > 1 ? "s" : ""} disponible${n > 1 ? "s" : ""}.`;
  };

  const choisir = (item: Item) => {
    select.value = item.option.value;
    input.value = item.option.text;
    // Le reste de la page écoute « change » sur le <select> (message automatique).
    select.dispatchEvent(new Event("change", { bubbles: true }));
    fermer();
  };

  /* Le champ affiche toujours l'option réellement choisie quand on le quitte :
     ce qui est visible = ce qui est envoyé. */
  const resynchroniser = () => {
    input.value = select.selectedOptions[0]?.text ?? "";
  };

  const deplacer = (sens: 1 | -1) => {
    const liste = visibles();
    if (liste.length === 0) return;
    const pos = actif ? liste.indexOf(actif) : -1;
    const suivant =
      pos === -1
        ? sens === 1 ? liste[0] : liste[liste.length - 1]
        : liste[(pos + sens + liste.length) % liste.length];
    activer(suivant);
  };

  /* ---------- Événements (tableau « Keyboard Interaction » de l'APG) ---------- */
  input.addEventListener("input", () => {
    filtrer(input.value);
    activer(null);
    ouvrir();
  });

  input.addEventListener("keydown", (e) => {
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        if (listbox.hidden) ouvrir();
        if (!e.altKey) deplacer(1); // Alt+↓ : ouvre sans bouger (APG)
        break;
      case "ArrowUp":
        e.preventDefault();
        if (listbox.hidden) ouvrir();
        deplacer(-1);
        break;
      case "Enter":
        // Sans option active, Entrée garde son rôle normal (envoyer le formulaire).
        if (!listbox.hidden && actif) {
          e.preventDefault();
          choisir(actif);
        }
        break;
      case "Escape":
        if (!listbox.hidden) {
          e.preventDefault();
          fermer();
          resynchroniser();
        }
        break;
    }
  });

  // Au clic, la liste entière s'affiche : on vient pour choisir, pas pour garder un filtre.
  input.addEventListener("click", () => {
    filtrer("");
    input.select();
    ouvrir();
  });

  input.addEventListener("blur", () => {
    fermer();
    resynchroniser();
  });

  // mousedown + preventDefault : le champ ne perd pas le focus avant le clic.
  listbox.addEventListener("mousedown", (e) => e.preventDefault());
  listbox.addEventListener("click", (e) => {
    const el = (e.target as HTMLElement).closest('[role="option"]');
    const item = items.find((i) => i.el === el);
    if (item) choisir(item);
  });

  /* ---------- Mise en place ---------- */
  const conteneur = document.createElement("div");
  conteneur.className = "relative";
  conteneur.append(input, listbox, statut);
  select.after(conteneur);
  select.hidden = true; // masqué mais toujours envoyé avec le formulaire
  if (label) label.htmlFor = input.id;
  filtrer("");
  statut.textContent = "";
  resynchroniser();
}
