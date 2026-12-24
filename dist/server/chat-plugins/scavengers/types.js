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
var types_exports = {};
__export(types_exports, {
  GameModeType: () => GameModeType,
  TwistType: () => TwistType
});
module.exports = __toCommonJS(types_exports);
var TwistType = /* @__PURE__ */ ((TwistType2) => {
  TwistType2["PerfectScore"] = "perfectscore";
  TwistType2["BonusRound"] = "bonusround";
  TwistType2["Incognito"] = "incognito";
  TwistType2["SpamFilter"] = "spamfilter";
  TwistType2["BlindIncognito"] = "blindincognito";
  TwistType2["TimeTrial"] = "timetrial";
  TwistType2["ScavengersFeud"] = "scavengersfeud";
  TwistType2["Minesweeper"] = "minesweeper";
  TwistType2["Pointless"] = "pointless";
  return TwistType2;
})(TwistType || {});
var GameModeType = /* @__PURE__ */ ((GameModeType2) => {
  GameModeType2["JumpStart"] = "jumpstart";
  GameModeType2["KOGames"] = "kogames";
  GameModeType2["ScavengerGames"] = "scavengergames";
  GameModeType2["PointRally"] = "pointrally";
  GameModeType2["TeamScavengers"] = "teamscavengers";
  return GameModeType2;
})(GameModeType || {});
//# sourceMappingURL=types.js.map
