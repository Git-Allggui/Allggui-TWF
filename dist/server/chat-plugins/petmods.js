"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var petmods_exports = {};
__export(petmods_exports, {
  commands: () => commands
});
module.exports = __toCommonJS(petmods_exports);
var import_lib = require("../../lib");
var import_rulesets = require("../../data/mods/gen9halloween/rulesets");
function formatMove(move, format) {
  const dex = Dex.forFormat(format);
  const parentDex = Dex.forFormat(dex.parentMod);
  move = dex.moves.get(move);
  const id = move.id;
  const custom = dex.data.Moves[id] !== parentDex.data.Moves[id];
  return custom ? `<button name="send" value="/dt ${move.name}, ${format.name}"		style="display: inline; padding: 0; border: 0; font: inherit; font-style: italic; cursor: pointer;		background: transparent; color: currentColor; -webkit-appearance: none;">${move.name}</i></button>` : `<a href="https://${Config.routes.dex}/moves/${move.id}" target="_blank" class="subtle" style="white-space:nowrap">${move.name}</a>`;
}
function formatAbility(ability, format) {
  const dex = Dex.forFormat(format);
  const parentDex = Dex.forFormat(dex.parentMod);
  ability = dex.abilities.get(ability);
  const id = Dex.toID(ability.name);
  const custom = dex.data.Abilities[id] !== parentDex.data.Abilities[id];
  return custom ? `<button name="send" value="/dt ${ability.name}, ${format.mod}"		style="display: inline; padding: 0; border: 0; font: inherit;		font-style: italic; cursor: pointer; background: transparent;		color: currentColor; -webkit-appearance: none;">${ability.name}</i></button>` : `<a href="https://${Config.routes.dex}/abilities/${ability.id}" target="_blank" class="subtle" style="white-space:nowrap">${ability.name}</a>`;
}
function formatItem(item, format) {
  const dex = Dex.forFormat(format);
  const parentDex = Dex.forFormat(dex.parentMod);
  item = dex.items.get(item);
  const id = Dex.toID(item.name);
  const custom = dex.data.Items[id] !== parentDex.data.Items[id];
  return custom ? `<button name="send" value="/dt ${item.name}, ${format.mod}"		style="display: inline; padding: 0; border: 0; font: inherit;		font-style: italic; cursor: pointer; background: transparent;		color: currentColor; -webkit-appearance: none;">${item.name}</i></button>` : `<a href="https://${Config.routes.dex}/items/${item.id}" target="_blank" class="subtle" style="white-space:nowrap">${item.name}</a>`;
}
function getSets(species, format) {
  const dex = Dex.forFormat(format);
  const dexFormat = Dex.formats.get(format);
  species = dex.species.get(species);
  const folderName = dexFormat.mod;
  const setsFile = JSON.parse(
    (0, import_lib.FS)(`data/random-battles/${folderName}/random-sets.json`).readIfExistsSync() || "{}"
  );
  const data = setsFile[species.id];
  if (!data?.sets?.length) return null;
  return data;
}
const commands = {
  chatbats: "petmodrandbats",
  pmotm: "petmodrandbats",
  pmlc: "petmodrandbats",
  halloadvent: "petmodrandbats",
  petmodrandbats(target, room, user, connection, cmd) {
    if (!target || cmd === "petmodrandbats") return this.parse(`/help petmodrandbats`);
    const format = Dex.formats.get(Dex.getAlias(Dex.toID(cmd)) || cmd);
    if (!format.exists) return this.errorReply(`No format named "${cmd}" was found.`);
    if (!this.runBroadcast()) return;
    const dex = Dex.forFormat(format);
    const searchResults = dex.dataSearch(target, ["Pokedex"]);
    if (!searchResults?.length) {
      throw new Chat.ErrorMessage(`No Pok\xE9mon named '${target}' was found in ${format}. (Check your spelling?)`);
    }
    let inexactMsg = "";
    if (searchResults[0].isInexact) {
      inexactMsg = `No Pok\xE9mon named '${target}' was found in ${format}. Searching for '${searchResults[0].name}' instead.`;
    }
    const species = dex.species.get(searchResults[0].name);
    if (species.id === "petmodder") {
      throw new Chat.ErrorMessage(`Showing all Petmodder sets would flood the chat, please search each forme individually.`);
    }
    const movesets = [];
    const setsToCheck = [species];
    if (species.otherFormes) setsToCheck.push(...species.otherFormes.map((pkmn) => dex.species.get(pkmn)));
    for (const pokemon of setsToCheck) {
      const data = getSets(pokemon, format);
      if (!data) continue;
      const sets = data.sets;
      const level = data.level;
      let buf2 = `<span class="gray">Moves for ${pokemon.name} in ${format.name}:</span><br/>`;
      buf2 += `<b>Level</b>: ${level}<br/>`;
      if (pokemon.id.includes("petmodder")) {
        buf2 += `<b>Rubba Dub Sub move:</b> ${import_rulesets.RUBBA_DUB_SUB_MOVES[Dex.toID(species.forme)]}`;
      }
      ;
      for (const set of sets) {
        if (set.role) buf2 += `<details class="details"><summary>${set.role}</summary>`;
        if (dex.gen === 9 && set.teraTypes) {
          buf2 += `<b>Tera Type${Chat.plural(set.teraTypes)}</b>: ${set.teraTypes.join(", ")}<br/>`;
        }
        buf2 += `<b>Moves</b>: ${set.movepool.sort().map((move) => formatMove(move, format)).join(", ")}<br/>`;
        if (set.abilities) {
          buf2 += `<b>Abilit${Chat.plural(set.abilities, "ies", "y")}</b>: ${set.abilities.sort().map((abil) => formatAbility(abil, format)).join(", ")}<br/>`;
        }
        if (set.items) {
          buf2 += `<b>Item${Chat.plural(set.items, "s", "")}</b>: ${set.items.sort().map((item) => formatItem(item, format)).join(", ")}`;
        }
        buf2 += "</details>";
      }
      movesets.push(buf2);
    }
    if (!movesets.length) {
      this.sendReply(inexactMsg);
      throw new Chat.ErrorMessage(`Error: ${species.name} has no data in ${format.name}`);
    }
    const buf = movesets.join("<hr/>");
    this.sendReply(inexactMsg);
    this.sendReplyBox(buf);
  },
  petmodrandbatshelp: [
    `/pmotm [pokemon] - Shows sets of a Pokemon in the Pet Mod of the Month.`,
    `/pmlc [pokemon] - Shows sets of a Pokemon in the Pet Mod Leader's Choice`,
    `/chatbats [pokemon] - Shows sets of a Pokemon in [Gen 9] Chatbats.`,
    `/halloadvent [pokemon] - Shows sets of a Pokemon in [Gen 9] Pet Mods's Halloween! Random Battle`
  ]
};
//# sourceMappingURL=petmods.js.map
