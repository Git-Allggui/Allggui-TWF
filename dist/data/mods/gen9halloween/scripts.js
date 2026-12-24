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
var scripts_exports = {};
__export(scripts_exports, {
  Scripts: () => Scripts
});
module.exports = __toCommonJS(scripts_exports);
var import_pokemon = require("../../../sim/pokemon");
var import_dex_species = require("../../../sim/dex-species");
const Scripts = {
  gen: 9,
  actions: {
    canTerastallize(pokemon) {
      return pokemon.baseSpecies.id === "ogerpon" ? pokemon.teraType : null;
    }
  },
  init() {
    this.modData("Learnsets", "lurantis").learnset.icehammer = ["9L1"];
    const parentPokedex = this.mod(this.parentMod).data.Pokedex;
    const families = /* @__PURE__ */ new Map();
    const normalPokemon = /* @__PURE__ */ new Set();
    const capPokemon = /* @__PURE__ */ new Set();
    for (const id in this.data.Pokedex) families.set(id, /* @__PURE__ */ new Set());
    for (const [id, species] of Object.entries(this.data.Pokedex)) {
      if (!parentPokedex[id]) {
        if (species.isNonstandard === "CAP") {
          capPokemon.add(id);
        } else if (species.isNonstandard !== "Unobtainable" && this.data.FormatsData[id]?.tier !== "Illegal") {
          normalPokemon.add(id);
        }
      }
      for (const name of [
        species.prevo,
        species.baseSpecies,
        ...species.evos || [],
        ...species.otherFormes || [],
        ...species.cosmeticFormes || []
      ]) {
        const relative = this.toID(name);
        if (!families.has(relative) || relative === id) continue;
        families.get(id).add(relative);
        families.get(relative).add(id);
      }
    }
    for (const roster of [normalPokemon, capPokemon]) {
      for (const id of roster) {
        for (const relative of families.get(id) || []) roster.add(relative);
      }
    }
    for (const [id, species] of Object.entries(this.data.Pokedex)) {
      if (species.isCosmeticForme) continue;
      const formats = this.data.FormatsData[id] || {};
      if (capPokemon.has(id) && (species.isNonstandard === "CAP" || !normalPokemon.has(id))) {
        this.data.FormatsData[id] = {
          ...formats,
          tier: "CAP",
          doublesTier: "CAP",
          natDexTier: "CAP",
          isNonstandard: "CAP"
        };
      } else if (!normalPokemon.has(id)) {
        this.data.FormatsData[id] = {
          ...formats,
          tier: "Illegal",
          doublesTier: "Illegal",
          natDexTier: "Illegal",
          isNonstandard: "Unobtainable"
        };
      } else if (formats.tier === "Illegal" && species.isNonstandard !== "Unobtainable") {
        this.data.FormatsData[id] = { ...formats, tier: "OU", doublesTier: "DOU", natDexTier: "OU" };
      }
    }
    this.species.speciesCache.set("grimm", new import_dex_species.Species({
      ...this.data.Pokedex.grimm,
      ...this.data.FormatsData.grimm
    }));
    const originalGet = this.species.get;
    this.species.get = function(name) {
      if (typeof name === "string") {
        const id = this.dex.toID(name);
        if (id === "sweyrupvanilla") name = "Sweyrup";
        if (id === "alcremiechocolateswirlmilk") name = "Alcremie-Chocolate-Swirl";
        if (id === "grimmhalloween") name = "Grimm";
      }
      return originalGet.call(this, name);
    };
  },
  pokemon: {
    setStatus(status, source = null, sourceEffect = null, ignoreImmunities = false) {
      const previousStatus = this.status;
      const effect = sourceEffect || this.battle.effect;
      const result = import_pokemon.Pokemon.prototype.setStatus.call(this, status, source, sourceEffect, ignoreImmunities);
      if (result && previousStatus && previousStatus !== this.status && (!this.status || this.status === "slp" && effect?.id === "rest")) {
        for (const holder of this.battle.getAllActive()) {
          if (!holder.hp || !this.isAlly(holder) || !holder.hasAbility("moralsupport")) continue;
          const uses = holder.m.moralSupportUses || 0;
          if (uses >= 2) continue;
          holder.m.moralSupportUses = uses + 1;
          this.battle.boost({ spa: 1 }, holder, holder, this.battle.dex.abilities.get("moralsupport"));
        }
      }
      return result;
    },
    isGrounded(negateImmunity = false) {
      if ("gravity" in this.battle.field.pseudoWeather) return true;
      if ("ingrain" in this.volatiles && this.battle.gen >= 4) return true;
      if ("smackdown" in this.volatiles) return true;
      const item = this.ignoringItem() ? "" : this.item;
      if (item === "ironball") return true;
      if (!negateImmunity && this.hasType("Flying") && !(this.hasType("???") && "roost" in this.volatiles)) return false;
      if (this.hasAbility(["levitate", "eelevate", "princesspower"]) && !this.battle.suppressingAbility(this)) return null;
      if ("magnetrise" in this.volatiles) return false;
      if ("telekinesis" in this.volatiles) return false;
      return item !== "airballoon";
    }
  }
};
//# sourceMappingURL=scripts.js.map
