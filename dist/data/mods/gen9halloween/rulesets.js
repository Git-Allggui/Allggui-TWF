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
var rulesets_exports = {};
__export(rulesets_exports, {
  RUBBA_DUB_SUB_MOVES: () => RUBBA_DUB_SUB_MOVES,
  Rulesets: () => Rulesets
});
module.exports = __toCommonJS(rulesets_exports);
const RUBBA_DUB_SUB_MOVES = {
  "starpiranhaplant": "Hyper Fang",
  "cyaneedle": "Rapid Spin",
  "appletunfan": "Stuff Cheeks",
  "anaconja": "Coil",
  "eggdude": "Soft-Boiled",
  "iforgetwhyimhere": "Overheat",
  "bekama": "Ancient Power",
  "athenastrive9": "Bouncy Bubble",
  "shadepied": "Splishy Splash",
  "orangesodapop": "Volt Switch",
  "mimik909": "Aurora Veil",
  "shreyashhy": "Fling",
  "flareth13": "Stuff Cheeks",
  "aninjadude": "Spectral Thief",
  "gaboswampert": "Scald",
  "zxgzxg": "Parting Shot",
  "auctoria": "Armor Cannon",
  "pileoftrubbish": "Mortal Spin",
  "desktopini": "Toxic",
  "yvonneon": "Sizzly Slide",
  "cchang21": "Wish",
  "goodchap": "Sketch",
  "cat111ca": "Giga Drain",
  "dragonpheonix333": "Tailwind",
  "bloatationdevice": "Rage Fist",
  "mena": "Wish",
  "mafusimp": "Thunder",
  "awesomedoom82": "Synthesis",
  "vishyfishy": "Fishious Rend",
  "thehisuiregion": "Jaw Lock",
  "toxicariados": "Toxic Thread",
  "retrosquad": "Thunder",
  "failuretoxic": "Metronome",
  "drag0n": "Dragon Energy",
  "georgetheduck": "Brave Bird",
  "rawwood": "Forest's Curse",
  "tdloriat": "Spiky Shield",
  "mintchip": "Chip Away",
  "serperiorgirl": "Moonblast",
  "theevilmouse": "False Surrender",
  "bubbytubby": "Calm Mind",
  "gastrodoniscool93": "Scald",
  "imaginaryneon": "Aura Sphere",
  "himithey": "Bullet Punch",
  "herring": "Revelation Dance",
  "happigoji": "Acid Spray",
  "no0bbattlerr": "Moonblast",
  "sards": "Fire Blast",
  "arestheomega": "No Retreat",
  "falchion": "Cross Chop",
  "shunblight": "Light Of Ruin",
  "tanny89k": "Triple Dive",
  "isangy": "Worry Seed",
  "emikatana": "Behemoth Blade",
  "pechanerd": "Parting Shot"
};
const Rulesets = {
  rubbadubsubrule: {
    effectType: "Rule",
    name: "Rubba Dub Sub Rule",
    onBegin() {
      for (const side of this.sides) {
        for (const pokemon of side.pokemon) {
          if (!pokemon.baseMoveSlots.find((s) => this.toID(s.id) === "rubbadubsub")) continue;
          const forme = this.toID(pokemon.baseSpecies.forme);
          const move = this.dex.moves.get(RUBBA_DUB_SUB_MOVES[forme]);
          if (!move || !move.exists) continue;
          const pp = move.noPPBoosts ? move.pp : move.pp * 8 / 5;
          const newSlot = {
            move: move.name,
            id: move.id,
            pp,
            maxpp: pp,
            target: move.target,
            disabled: false,
            disabledSource: "",
            used: false
          };
          const index = pokemon.baseMoveSlots.findIndex((s) => this.toID(s.id) === "rubbadubsub");
          pokemon.baseMoveSlots[index] = pokemon.moveSlots[index] = { ...newSlot };
        }
      }
    }
  },
  dynamaxclause: {
    inherit: true,
    onBegin() {
      this.add("rule", "Oops! All Petmodder!: All Pokemon are Petmodder formes.");
    },
    onBattleStart() {
      this.add(`raw`, `<img src='https://cdn.discordapp.com/emojis/1269814686728327240.webp?size=480'>`);
    }
  }
};
//# sourceMappingURL=rulesets.js.map
