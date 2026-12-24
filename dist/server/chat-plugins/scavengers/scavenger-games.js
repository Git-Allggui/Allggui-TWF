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
var scavenger_games_exports = {};
__export(scavenger_games_exports, {
  INVALID_TWIST_COMBOS: () => INVALID_TWIST_COMBOS,
  ScavMods: () => ScavMods,
  ScavengerGameTemplate: () => ScavengerGameTemplate
});
module.exports = __toCommonJS(scavenger_games_exports);
var import_scavengers = require("./scavengers");
var import_lib = require("../../../lib");
var import_types = require("./types");
/**
 * Scavengers Games Plugin
 * Pokemon Showdown - http://pokemonshowdown.com/
 *
 * This plugin stores the different possible game modes and twists that take place in Scavengers.
 *
 * @license MIT license
 */
const INVALID_TWIST_COMBOS = [
  [/* @__PURE__ */ new Set([import_types.TwistType.ScavengersFeud]), /* @__PURE__ */ new Set([import_types.TwistType.BonusRound])]
  // Both insert a fourth question
];
function toSeconds(time) {
  const parts = time.split(":").reverse();
  return parts.map((value, index) => parseInt(value) * 60 ** index).reduce((a, b) => a + b);
}
class Leaderboard {
  constructor() {
    this.data = {};
  }
  addPoints(name, aspect, points, noUpdate) {
    const userid = toID(name);
    if (!userid || userid === "constructor" || !points) return this;
    if (!this.data[userid]) this.data[userid] = { name };
    if (!this.data[userid][aspect]) this.data[userid][aspect] = 0;
    this.data[userid][aspect] += points;
    if (!noUpdate) this.data[userid].name = name;
    return this;
  }
  visualize(sortBy, userid) {
    return new Promise((resolve, reject) => {
      let lowestScore = Infinity;
      let lastPlacement = 1;
      const ladder = import_lib.Utils.sortBy(
        Object.entries(this.data).filter(([u, bit]) => sortBy in bit),
        ([u, bit]) => -bit[sortBy]
      ).map(([u, bit], i) => {
        if (bit[sortBy] !== lowestScore) {
          lowestScore = bit[sortBy];
          lastPlacement = i + 1;
        }
        return {
          rank: lastPlacement,
          ...bit
        };
      });
      if (userid) {
        const rank = ladder.find((entry) => toID(entry.name) === userid);
        resolve(rank);
      } else {
        resolve(ladder);
      }
    });
  }
  async htmlLadder() {
    const data = await this.visualize("points");
    return `<div class="ladder" style="overflow-y: scroll; max-height: 170px;"><table style="width: 100%"><tr><th>Rank</th><th>Name</th><th>Points</th></tr>${data.map((line) => `<tr><td>${line.rank}</td><td>${line.name}</td><td>${line.points}</td></tr>`).join("")}</table></div>`;
  }
}
const TWISTS = {
  [import_types.TwistType.PerfectScore]: {
    name: "Perfect Score",
    id: import_types.TwistType.PerfectScore,
    desc: "Players who finish the hunt without submitting a single wrong answer get a shoutout!",
    onAfterLoad() {
      this.modData[import_types.TwistType.PerfectScore] = { leftGame: /* @__PURE__ */ new Set() };
    },
    onLeave(player) {
      this.modData[import_types.TwistType.PerfectScore].leftGame.add(player.id);
    },
    onSubmit(player, value) {
      const currentQuestion = player.currentQuestion;
      const modData = player.modData[import_types.TwistType.PerfectScore];
      if (!modData.answers) modData.answers = {};
      if (!modData.answers[currentQuestion])
        modData.answers[currentQuestion] = [];
      if (modData.answers[currentQuestion].includes(value)) return;
      modData.answers[currentQuestion].push(value);
    },
    onComplete(finish, player) {
      const isPerfect = !this.modData[import_types.TwistType.PerfectScore].leftGame?.has(finish.id) && Object.values(
        player.modData[import_types.TwistType.PerfectScore].answers ?? {}
      ).every((attempts) => attempts.length <= 1);
      finish.modData[import_types.TwistType.PerfectScore].isPerfect = isPerfect;
    },
    onAfterEndPriority: 1,
    onAfterEnd(isReset) {
      if (isReset) return;
      const perfect = this.completed.filter((entry) => entry.modData[import_types.TwistType.PerfectScore].isPerfect).map((entry) => entry.name);
      if (perfect.length) {
        this.announce(import_lib.Utils.html`${Chat.toListString(perfect)} ${perfect.length > 1 ? "have" : "has"} completed the hunt without a single wrong answer!`);
      }
    }
  },
  [import_types.TwistType.BonusRound]: {
    name: "Bonus Round",
    id: import_types.TwistType.BonusRound,
    desc: "Players can choose whether or not they choose to complete the 4th question.",
    onAfterLoadPriority: 4,
    onAfterLoad() {
      if (this.questions.length === 3) {
        throw new Chat.ErrorMessage("This twist requires at least four questions.");
      } else {
        this.questions[this.questions.length - 1].hint += " (You may choose to skip this question using ``/scavenge skip``.)";
      }
    },
    onSubmitPriority: 4,
    onSubmit(player, value) {
      const currentQuestion = player.currentQuestion;
      if (value === "skip" && currentQuestion + 1 === this.questions.length) {
        player.sendRoom("You have opted to skip the current question.");
        player.modData[import_types.TwistType.BonusRound].skippedQuestion = true;
        this.onComplete(player);
        return true;
      }
    },
    onComplete(finish, player) {
      const noSkipBonus = !player.modData[import_types.TwistType.BonusRound].skippedQuestion;
      finish.modData[import_types.TwistType.BonusRound] = { noSkipBonus };
    },
    onAfterEndPriority: 1,
    onAfterEnd(isReset) {
      if (isReset) return;
      const noSkip = this.completed.filter((entry) => entry.modData[import_types.TwistType.BonusRound].noSkipBonus).map((entry) => entry.name);
      if (noSkip.length) {
        this.announce(import_lib.Utils.html`${Chat.toListString(noSkip)} ${noSkip.length > 1 ? "have" : "has"} completed the hunt without skipping the last question!`);
      }
    }
  },
  [import_types.TwistType.Incognito]: {
    name: "Incognito",
    id: import_types.TwistType.Incognito,
    desc: "Upon answering the last question correctly, the player's finishing time will not be announced in the room! Results will only be known at the end of the hunt.",
    onCorrectAnswerPriority: 1,
    onCorrectAnswer(player, value) {
      if (player.currentQuestion + 1 >= this.questions.length) {
        player.currentQuestion++;
        this.onComplete(player);
        player.sendRoom(`Congratulations! You have gotten the correct answer.`);
        player.sendRoom(`This is a special style where finishes aren't announced! To see your placement, wait for the hunt to end. Until then, it's your secret that you finished!`);
        return false;
      }
    },
    onHideCompletionPriority: 4,
    onHideCompletion() {
      return true;
    }
  },
  [import_types.TwistType.BlindIncognito]: {
    name: "Blind Incognito",
    id: import_types.TwistType.BlindIncognito,
    desc: "Upon completing the last question, neither you nor other players will know if the last question is correct! You may be in for a nasty surprise when the hunt ends!",
    onAnySubmitPriority: 4,
    onAnySubmit(player, value) {
      if (player.modData[import_types.TwistType.BlindIncognito].preCompleted) {
        player.sendRoom(`That may or may not be the right answer - if you aren't confident, you can try again!`);
        return true;
      }
    },
    onCorrectAnswerPriority: 2,
    // Overrides Incognito
    onCorrectAnswer(player, value) {
      if (player.currentQuestion + 1 >= this.questions.length) {
        player.currentQuestion++;
        this.onComplete(player);
        player.sendRoom(`That may or may not be the right answer - if you aren't confident, you can try again!`);
        return true;
      }
    },
    onIncorrectAnswerPriority: 1,
    onIncorrectAnswer(player, value) {
      if (player.currentQuestion + 1 >= this.questions.length) {
        player.sendRoom(`That may or may not be the right answer - if you aren't confident, you can try again!`);
        return false;
      }
    },
    onHideCompletionPriority: 4,
    onHideCompletion() {
      return true;
    },
    onCompletePriority: 1,
    onComplete(finish, player) {
      player.completed = false;
      player.modData[import_types.TwistType.BlindIncognito].preCompleted = true;
    },
    onAfterComplete() {
      return true;
    }
  },
  [import_types.TwistType.SpamFilter]: {
    name: "Spam Filter",
    id: import_types.TwistType.SpamFilter,
    desc: "Every wrong answer adds 30 seconds to your final time!",
    onIncorrectAnswer(player, value) {
      const modData = player.modData[import_types.TwistType.SpamFilter];
      if (!modData.incorrect) modData.incorrect = [];
      const id = `${player.currentQuestion}-${value}`;
      if (modData.incorrect.includes(id)) return;
      modData.incorrect.push(id);
    },
    onComplete(finish, player) {
      const seconds = toSeconds(finish.time);
      const incorrect = player.modData[import_types.TwistType.SpamFilter].incorrect ?? [];
      const penalty = 30 * incorrect.length;
      const totalTime = seconds + penalty;
      const finalTime = Chat.toDurationString(totalTime * 1e3, {
        hhmmss: true
      });
      finish.time = finalTime;
      if (totalTime > 60) finish.blitz = false;
      finish.modData[import_types.TwistType.SpamFilter].totalTime = totalTime;
      finish.modData[import_types.TwistType.SpamFilter].penalty = penalty * 1e3;
    },
    onConfirmCompletion(player, _time, _blitz, place, result) {
      const { blitz, time } = result;
      const incorrect = player.modData[import_types.TwistType.SpamFilter].incorrect;
      const deductionMessage = incorrect?.length ? Chat.count(incorrect, "incorrect guesses", "incorrect guess") : "Perfect!";
      return `<em>${import_lib.Utils.escapeHTML(
        player.name
      )}</em> has finished the hunt! (Final Time: ${time} - ${deductionMessage}${blitz ? " - BLITZ" : ""})`;
    },
    onEndPriority: 2,
    onEnd() {
      import_lib.Utils.sortBy(
        this.completed,
        (entry) => entry.modData[import_types.TwistType.SpamFilter].totalTime ?? -1
      );
    }
  },
  [import_types.TwistType.TimeTrial]: {
    name: "Time Trial",
    id: import_types.TwistType.TimeTrial,
    desc: "Time starts when the player starts the hunt!",
    onAfterLoadPriority: 4,
    onAfterLoad() {
      if (this.questions.length === 3) {
        throw new Chat.ErrorMessage(
          "This twist requires at least four questions."
        );
      }
      const modData = this.modData[import_types.TwistType.TimeTrial];
      modData.altIps = {};
      modData.startTimes = {};
    },
    onJoin(user) {
      const modData = this.modData[import_types.TwistType.TimeTrial];
      if (!Config.noipchecks) {
        const altIp = user.ips?.find(
          (ip) => modData.altIps[ip] && modData.altIps[ip].id !== user.id
        );
        if (altIp) {
          user.sendTo(
            this.room,
            `You already have started the hunt as ${modData.altIps[altIp].name}.`
          );
          return true;
        }
      }
      if (!modData.startTimes[user.id])
        modData.startTimes[user.id] = Date.now();
      if (this.addPlayer(user)) {
        this.cacheUserIps(user);
        delete this.leftHunt[user.id];
        user.sendTo(this.room, "You joined the scavenger hunt! Use the command /scavenge to answer.");
        this.onSendQuestion(user);
      } else {
        user.sendTo(this.room, "You have already joined the hunt.");
      }
      return true;
    },
    onLeave(player) {
      for (const ip of player.joinIps) {
        this.modData[import_types.TwistType.TimeTrial].altIps[ip] = {
          id: player.id,
          name: player.name
        };
      }
    },
    onCompletePriority: -1,
    // Handles cases from SpamFilter and the Incognitos
    onComplete(finish, player) {
      const now = Date.now();
      const takenTime = now - this.modData[import_types.TwistType.TimeTrial].startTimes[player.id];
      finish.time = Chat.toDurationString(takenTime, { hhmmss: true });
      finish.modData[import_types.TwistType.TimeTrial].duration = takenTime;
      this.completed.push(finish);
      const place = import_lib.Utils.formatOrder(this.completed.length);
      const hideFinish = this.runEvent("HideCompletion");
      if (!hideFinish)
        this.announce(
          import_lib.Utils.html`<em>${finish.name}</em> is the ${place} player to finish the hunt! (${Chat.toDurationString(takenTime, { hhmmss: true })}${finish.blitz ? " - BLITZ" : ""})`
        );
      import_lib.Utils.sortBy(
        this.completed,
        (entry) => entry.modData[import_types.TwistType.TimeTrial].duration ?? Infinity
      );
      player.destroy();
      return true;
    },
    onEndPriority: -1,
    onEnd() {
      import_lib.Utils.sortBy(this.completed, (entry) => {
        const duration = entry.modData[import_types.TwistType.TimeTrial].duration;
        if (typeof duration !== "number") return Infinity;
        if (this.modsList.includes(import_types.TwistType.SpamFilter)) {
          return duration + (entry.modData[import_types.TwistType.SpamFilter]?.penalty ?? 0);
        }
        return duration;
      });
    }
  },
  [import_types.TwistType.ScavengersFeud]: {
    name: "Scavengers Feud",
    id: import_types.TwistType.ScavengersFeud,
    desc: "After completing the hunt, players will guess what the most common incorrect answer for each question is.",
    onAfterLoadPriority: 4,
    onAfterLoad() {
      this.modData[import_types.TwistType.ScavengersFeud].guesses = {};
      this.modData[import_types.TwistType.ScavengersFeud].incorrect = this.questions.map(
        () => ({})
      );
      this.questions.push({
        hint: "Please enter what you think are the most common incorrect answers to each question. (Enter your guesses in the order of the previous questions, and separate them with a comma)",
        answer: ["Any"],
        spoilers: []
      });
    },
    onIncorrectAnswer(player, value) {
      const curr = player.currentQuestion;
      const incorrect = this.modData[import_types.TwistType.ScavengersFeud].incorrect;
      if (!incorrect[curr][value]) incorrect[curr][value] = /* @__PURE__ */ new Set();
      incorrect[curr][value].add(player.id);
    },
    onSubmitPriority: 1,
    onSubmit(player, valueToId, value) {
      const currentQuestion = player.currentQuestion;
      if (currentQuestion + 1 === this.questions.length) {
        const guesses = value.split(",").map(import_scavengers.sanitizeAnswer);
        if (guesses.length !== this.questions.length - 1) {
          player.sendRoom(`You must enter guesses for all questions (you entered ${guesses.length} guesses, but there are ${this.questions.length - 1} questions.)`);
          return true;
        }
        this.modData[import_types.TwistType.ScavengersFeud].guesses[player.id] = guesses;
        this.onComplete(player);
        return true;
      }
    },
    onEnd() {
      this.questions.pop();
    },
    onAfterEnd(isReset) {
      if (isReset) return;
      const buffer = [];
      for (const [idx, data] of this.modData[import_types.TwistType.ScavengersFeud].incorrect.entries()) {
        let collection = [];
        for (const str in data) {
          collection.push({ count: data[str].size, value: str });
        }
        collection = collection.sort((a, b) => b.count - a.count);
        const maxValue = collection[0]?.count || 0;
        const matches = collection.filter((pair) => pair.count === maxValue).map((pair) => pair.value);
        const matchedPlayers = [];
        for (const playerid in this.modData[import_types.TwistType.ScavengersFeud].guesses) {
          const guesses = this.modData[import_types.TwistType.ScavengersFeud].guesses[playerid];
          if (matches.includes(guesses[idx]))
            matchedPlayers.push(playerid);
        }
        const matchDisplay = matches.length ? matches.join(", ") : "No wrong answers!";
        const playerDisplay = matches.length ? matchedPlayers.length ? `- ${matchedPlayers.join(", ")}` : "- No one guessed correctly!" : "";
        buffer.push(`Q${idx + 1}: ${matchDisplay} ${playerDisplay}`);
      }
      this.announce(`<h3>Most common incorrect answers:</h3>${buffer.join("<br />")}`);
    }
  },
  [import_types.TwistType.Pointless]: {
    id: import_types.TwistType.Pointless,
    name: "Pointless",
    desc: "Players get bonus points for guessing the least commonly guessed answers.",
    onAfterLoad() {
      this.modData[import_types.TwistType.Pointless].correct = this.questions.map(
        () => ({})
      );
    },
    onCorrectAnswer(player, value) {
      const curr = player.currentQuestion;
      const correct = this.modData[import_types.TwistType.Pointless].correct;
      if (!correct[curr][value]) correct[curr][value] = [];
      if (correct[curr][value].includes(player.id)) return;
      correct[curr][value].push(player.id);
    },
    onAfterEnd(isReset) {
      if (isReset) return;
      const buffer = [];
      for (const [idx, data] of this.modData[import_types.TwistType.Pointless].correct.entries()) {
        const list = Object.entries(data).map(([value, players]) => ({ players, count: players.length, value }));
        const minValue = Math.min(...list.map((entry) => entry.count));
        const minEntries = list.filter((entry) => entry.count === minValue);
        const matchDisplay = minEntries.map((entry) => this.questions[idx].answer.find((answer) => toID(answer) === entry.value)).join(", ");
        const playerDisplay = minEntries.flatMap((entry) => entry.players.map((foundPlayer) => this.players.find((player) => player.id === foundPlayer).name)).join(", ");
        buffer.push(`Q${idx + 1}: ${matchDisplay} - ${playerDisplay}`);
      }
      this.announce(`<h3>Least frequent correct answers:</h3>${buffer.join("<br />")}`);
    }
  },
  [import_types.TwistType.Minesweeper]: {
    id: import_types.TwistType.Minesweeper,
    name: "Minesweeper",
    desc: "The huntmaker adds 'mines' to the hunt using `!(mine)` - players that dodge all mines get extra points, while the huntmaker gets points every time a mine is hit.",
    onLoadPriority: 4,
    onLoad(q) {
      for (let i = this.modsList.includes(import_types.TwistType.TimeTrial) ? 2 : 0; i < q.length; i += 2) {
        const answer = q[i + 1];
        if (answer.filter((ans) => ans.startsWith("!")).length === 0) {
          throw new Chat.ErrorMessage(
            `No mines were added for question #${i / 2 + 1}.`
          );
        }
        if (answer.filter((ans) => !ans.startsWith("!")).length === 0) {
          throw new Chat.ErrorMessage(
            `No correct answers were added for question #${i / 2 + 1}.`
          );
        }
      }
    },
    onAfterLoadPriority: -1,
    // needs to run after questions are all updated
    onAfterLoad() {
      this.modData[import_types.TwistType.Minesweeper].guesses = this.questions.map(
        () => ({})
      );
      this.modData[import_types.TwistType.Minesweeper].mines = [];
      for (const question of this.questions) {
        this.modData[import_types.TwistType.Minesweeper].mines.push(question.answer.filter((ans) => ans.startsWith("!")));
        question.answer = question.answer.filter((ans) => !ans.startsWith("!"));
      }
    },
    onEditQuestion(questionNumber, questionAnswer, value) {
      if (questionAnswer === "question") questionAnswer = "hint";
      if (!["hint", "answer"].includes(questionAnswer)) return false;
      let answer = [];
      if (questionAnswer === "answer") {
        answer = value.split(";").map((p) => p.trim());
      }
      if (!questionNumber || questionNumber < 1 || questionNumber > this.questions.length || !answer && !value) {
        return false;
      }
      questionNumber--;
      if (questionAnswer === "answer") {
        this.modData[import_types.TwistType.Minesweeper].mines[questionNumber] = answer.filter((ans) => ans.startsWith("!"));
        this.questions[questionNumber].answer = answer.filter((ans) => !ans.startsWith("!"));
      } else {
        this.questions[questionNumber].hint = value;
      }
      this.announce(`The ${questionAnswer} for question ${questionNumber + 1} has been edited.`);
      if (questionAnswer === "hint") {
        for (const p in this.playerTable) {
          this.playerTable[p].onNotifyChange(questionNumber);
        }
      }
      return true;
    },
    onIncorrectAnswer(player, value) {
      const curr = player.currentQuestion;
      const guesses = this.modData[import_types.TwistType.Minesweeper].guesses[curr];
      if (!guesses[player.id]) guesses[player.id] = /* @__PURE__ */ new Set();
      guesses[player.id].add((0, import_scavengers.sanitizeAnswer)(value));
    },
    onShowEndBoard(endedBy) {
      const sliceIndex = this.gameType === "official" ? 5 : 3;
      const hosts = Chat.toListString(this.hosts.map((h) => `<em>${import_lib.Utils.escapeHTML(h.name)}</em>`));
      const mines = [];
      for (const mineSet of this.modData[import_types.TwistType.Minesweeper].mines) {
        mines.push(mineSet.map((mine) => ({ mine: mine.substr(1), users: [] })));
      }
      for (const player of Object.values(this.playerTable)) {
        if (!player) continue;
        const playerMines = player.modData[import_types.TwistType.Minesweeper].mines ?? [];
        for (const { index, mine } of playerMines) {
          mines[index].find((obj) => obj.mine === mine)?.users.push(player.name);
        }
      }
      for (const mineSet of mines) import_lib.Utils.sortBy(mineSet, (mine) => mine.mine);
      this.announce(
        `The ${this.gameType ? `${this.gameType} ` : ""}scavenger hunt by ${hosts} was ended ${endedBy ? "by " + import_lib.Utils.escapeHTML(endedBy.name) : "automatically"}.<br />${this.completed.slice(0, sliceIndex).map(
          (p, i) => `${import_lib.Utils.formatOrder(
            i + 1
          )} place: <em>${import_lib.Utils.escapeHTML(
            p.name
          )}</em> <span style="color: lightgreen;">[${p.time}]</span>.<br />`
        ).join("")}${this.completed.length > sliceIndex ? `Consolation Prize: ${this.completed.slice(sliceIndex).map(
          (e) => `<em>${import_lib.Utils.escapeHTML(
            e.name
          )}</em> <span style="color: lightgreen;">[${e.time}]</span>`
        ).join(", ")}<br />` : ""}<br /><details style="cursor: pointer;"><summary>Solution: </summary><br />${this.questions.map(
          (q, i) => `${i + 1}) ${this.formatOutput(
            q.hint
          )} <span style="color: lightgreen">[<em>${import_lib.Utils.escapeHTML(
            q.answer.join(" / ")
          )}</em>]</span><br/>` + (mines[i].length > 0 ? `<details style="cursor: pointer;"><summary>Mines: </summary>${mines[i].map(
            ({ mine, users }) => import_lib.Utils.escapeHTML(
              `${mine}: ${users.join(" / ") || "-"}`
            )
          ).join("<br />")}</details>` : "")
        ).join("<br />")}</details>`
      );
      return true;
    },
    onEnd(isReset) {
      if (isReset) return;
      for (const [q, guessObj] of this.modData[import_types.TwistType.Minesweeper].guesses.entries()) {
        const mines = this.modData[import_types.TwistType.Minesweeper].mines[q];
        for (const [playerId, guesses] of Object.entries(guessObj)) {
          const player = this.playerTable[playerId];
          if (!player) continue;
          if (!player.modData[import_types.TwistType.Minesweeper].mines)
            player.modData[import_types.TwistType.Minesweeper].mines = [];
          player.modData[import_types.TwistType.Minesweeper].mines.push(
            ...mines.filter((mine) => guesses.has((0, import_scavengers.sanitizeAnswer)(mine))).map((mine) => ({ index: q, mine: mine.substr(1) }))
          );
        }
      }
    },
    onAfterEndPriority: 1,
    onAfterEnd(isReset) {
      if (isReset) return;
      const noMines = [];
      for (const { name } of this.completed) {
        const player = this.playerTable[toID(name)];
        if (!player) continue;
        if (!player.modData[import_types.TwistType.Minesweeper].mines?.length)
          noMines.push(name);
      }
      if (noMines.length) {
        this.announce(import_lib.Utils.html`${Chat.toListString(noMines)} ${noMines.length > 1 ? "have" : "has"} completed the hunt without hitting a single mine!`);
      }
    }
  }
};
const MODES = {
  ko: "kogames",
  kogames: {
    name: "KO Games",
    id: "kogames",
    mod: {
      name: "KO Games",
      id: import_types.GameModeType.KOGames,
      isGameMode: true,
      onLoad() {
        this.allowRenames = false;
      },
      onJoinPriority: 4,
      onJoin(user) {
        const game = this.room.scavgame;
        if (game.playerlist && !game.playerlist.includes(user.id)) {
          user.sendTo(
            this.room,
            "You are not allowed to join this scavenger hunt."
          );
          return true;
        }
      },
      onAfterEnd() {
        const game = this.room.scavgame;
        if (!this.completed.length) {
          this.announce("No one has completed the hunt - the round has been void.");
          return;
        }
        game.round++;
        if (!game.playerlist) {
          game.playerlist = this.completed.map((entry) => toID(entry.name));
          this.announce(`Round ${game.round} - ${Chat.toListString(this.completed.map((p) => `<em>${p.name}</em>`))} have successfully completed the last hunt and have moved on to the next round!`);
        } else {
          let eliminated = [];
          const completed = this.completed.map((entry) => toID(entry.name));
          if (completed.length === game.playerlist.length) {
            eliminated.push(completed.pop());
            game.playerlist = game.playerlist.filter((userid) => completed.includes(userid));
          } else {
            eliminated = game.playerlist.filter((userid) => !completed.includes(userid));
            for (const username of eliminated) {
              const userid = toID(username);
              game.playerlist = game.playerlist.filter((pid) => pid !== userid);
            }
          }
          this.announce(`Round ${game.round} - ${Chat.toListString(eliminated.map((n) => `<em>${n}</em>`))} ${Chat.plural(eliminated, "have", "has")} been eliminated! ${Chat.toListString(game.playerlist.map((p) => `<em>${this.playerTable[p].name}</em>`))} have successfully completed the last hunt and have moved on to the next round!`);
        }
        if (game.playerlist.length === 1) {
          const winningUser = Users.get(game.playerlist[0]);
          const winner = winningUser ? winningUser.name : game.playerlist[0];
          this.announce(`Congratulations to the winner - ${winner}!`);
          game.destroy();
        } else if (!game.playerlist.length) {
          this.announce("Everyone has been eliminated! Better luck next time!");
          game.destroy();
        }
      }
    },
    round: 0,
    playerlist: null
  },
  scav: "scavengergames",
  scavgames: "scavengergames",
  scavengergames: {
    name: "Scavenger Games",
    id: "scavengergames",
    mod: {
      name: "Scavenger Games",
      id: import_types.GameModeType.ScavengerGames,
      isGameMode: true,
      onLoad() {
        this.allowRenames = false;
        this.setTimer(1);
      },
      onJoinPriority: 4,
      onJoin(user) {
        const game = this.room.scavgame;
        if (game.playerlist && !game.playerlist.includes(user.id)) {
          user.sendTo(this.room, "You are not allowed to join this scavenger hunt.");
          return true;
        }
      },
      onAfterEnd() {
        const game = this.room.scavgame;
        if (!this.completed.length) {
          this.announce("No one has completed the hunt - the round has been void.");
          return;
        }
        game.round++;
        let eliminated = [];
        if (!game.playerlist) {
          game.playerlist = this.completed.map((entry) => toID(entry.name));
        } else {
          const completed = this.completed.map((entry) => toID(entry.name));
          eliminated = game.playerlist.filter((userid) => !completed.includes(userid));
          for (const username of eliminated) {
            const userid = toID(username);
            game.playerlist = game.playerlist.filter((pid) => pid !== userid);
          }
        }
        this.announce(
          `Round ${game.round} - ${Chat.toListString(
            eliminated.map((n) => `<em>${n}</em>`)
          )} ${eliminated.length ? `${Chat.plural(
            eliminated,
            "have",
            "has"
          )} been eliminated!` : ""} ${Chat.toListString(
            game.playerlist.map(
              (p) => `<em>${this.playerTable[p].name}</em>`
            )
          )} have successfully completed the last hunt and have moved on to the next round!`
        );
        if (game.playerlist.length === 1) {
          const winningUser = Users.get(game.playerlist[0]);
          const winner = winningUser ? winningUser.name : game.playerlist[0];
          this.announce(`Congratulations to the winner - ${winner}!`);
          game.destroy();
        } else if (!game.playerlist.length) {
          this.announce("Everyone has been eliminated! Better luck next time!");
          game.destroy();
        }
      }
    },
    round: 0,
    playerlist: null
  },
  pr: "pointrally",
  pointrally: {
    name: "Point Rally",
    id: "pointrally",
    pointDistribution: [50, 40, 32, 25, 20, 15, 10],
    mod: {
      name: "Point Rally",
      id: import_types.GameModeType.PointRally,
      isGameMode: true,
      onLoad() {
        const game = this.room.scavgame;
        this.announce(`Round ${++game.round}`);
      },
      onAfterEnd() {
        const game = this.room.scavgame;
        for (const [i, completed] of this.completed.map((e) => e.name).entries()) {
          const points = game.pointDistribution[i] || game.pointDistribution[game.pointDistribution.length - 1];
          game.leaderboard.addPoints(completed, "points", points);
        }
        const room = this.room;
        game.leaderboard.htmlLadder().then((html) => {
          room.add(`|raw|${html}`).update();
        });
      }
    },
    round: 0,
    leaderboard: true
  },
  js: "jumpstart",
  jump: "jumpstart",
  jumpstart: {
    name: "Jump Start",
    id: "jumpstart",
    jumpstart: [60, 40, 30, 20, 10],
    round: 0,
    mod: {
      name: "Jump Start",
      id: import_types.GameModeType.JumpStart,
      isGameMode: true,
      onLoad() {
        const game = this.room.scavgame;
        if (game.round === 0) return;
        const maxTime = Math.max(...game.jumpstart);
        this.modData[import_types.GameModeType.JumpStart].jumpstartTimers = [];
        const jumpstartTimers = this.modData[import_types.GameModeType.JumpStart].jumpstartTimers;
        this.modData[import_types.GameModeType.JumpStart].answerLock = true;
        for (const [i, time] of game.jumpstart.entries()) {
          if (!game.completed[i]) break;
          jumpstartTimers[i] = setTimeout(() => {
            const target = game.completed.shift();
            if (!target) return;
            const staffHost = Users.get(this.staffHostId);
            const targetUser = Users.get(target);
            if (targetUser) {
              if (staffHost) staffHost.sendTo(this.room, `${targetUser.name} has received their first hint early.`);
              targetUser.sendTo(
                this.room,
                `|raw|<strong>The first hint to the next hunt is:</strong> <div style="overflow:auto; max-height: 50vh"> ${this.formatOutput(this.questions[0].hint)}</div>`
              );
              targetUser.sendTo(
                this.room,
                `|notify|Early Hint|The first hint to the next hunt is: <div style="overflow:auto; max-height: 50vh">  ${this.formatOutput(this.questions[0].hint)}</div>`
              );
            }
          }, (maxTime - time) * 1e3 + 5e3);
        }
        jumpstartTimers[jumpstartTimers.length] = setTimeout(() => {
          this.modData[import_types.GameModeType.JumpStart].answerLock = false;
          const message = this.getCreationMessage(true);
          this.room.add(message).update();
          this.announce("You may start guessing!");
          this.startTime = Date.now();
        }, 1e3 * (maxTime + 5));
      },
      onJoinPriority: 4,
      onJoin(user) {
        if (this.modData[import_types.GameModeType.JumpStart].answerLock) {
          user.sendTo(this.room, `The hunt is not open for guesses yet!`);
          return true;
        }
      },
      onViewHuntPriority: 4,
      onViewHunt(user) {
        if (this.modData[import_types.GameModeType.JumpStart].answerLock && !(this.hosts.some((h) => h.id === user.id) || user.id === this.staffHostId)) {
          return true;
        }
      },
      onCreateCallback() {
        if (this.modData[import_types.GameModeType.JumpStart].answerLock) {
          return `|raw|<div class="broadcast-blue"><strong>${["official", "unrated"].includes(this.gameType) ? "An" : "A"} ${this.gameType} Scavenger Hunt by <em>${import_lib.Utils.escapeHTML(Chat.toListString(this.hosts.map((h) => h.name)))}</em> has been started${this.hosts.some((h) => h.id === this.staffHostId) ? "" : ` by <em>${import_lib.Utils.escapeHTML(this.staffHostName)}</em>`}.<br />The first hint is currently being handed out to early finishers.`;
        }
      },
      onEnd(reset) {
        const jumpstartTimers = this.modData[import_types.GameModeType.JumpStart].jumpstartTimers;
        if (jumpstartTimers) {
          for (const timer of jumpstartTimers) {
            clearTimeout(timer);
          }
        }
        const game = this.room.scavgame;
        if (!reset) {
          if (game.round === 0) {
            game.completed = this.completed.map((entry) => toID(entry.name));
            game.round++;
          } else {
            game.destroy();
          }
        }
      }
    }
  },
  ts: "teamscavs",
  tscav: "teamscavs",
  teamscavengers: "teamscavs",
  teamscavs: {
    name: "Team Scavs",
    id: "teamscavs",
    /* {
    	[team
    	name: string]: {
    	  name: string[],
    	  players: UserID[],
    	  answers: string[],
    	  question: number,
    	  completed: boolean
    	}
      } */
    teams: {},
    teamAnnounce(player, message) {
      const team = this.getPlayerTeam(player);
      for (const userid of team.players) {
        const user = Users.getExact(userid);
        if (!user?.connected) continue;
        user.sendTo(this.room, `|raw|<div class="infobox">${message}</div>`);
      }
    },
    getPlayerTeam(player) {
      const game = this.room.scavgame;
      for (const teamID in game.teams) {
        const team = game.teams[teamID];
        if (team.players.includes(player.id)) {
          return team;
        }
      }
      return null;
    },
    advanceTeam(answerer, isFinished) {
      const hunt = this.room.getGame(import_scavengers.ScavengerHunt);
      const team = this.getPlayerTeam(answerer);
      team.question++;
      const question = hunt.getQuestion(team.question);
      for (const userid of team.players) {
        const user = Users.getExact(userid);
        if (!user) continue;
        user.sendTo(this.room, question);
      }
      team.answers = [];
    },
    mod: {
      name: "Team Scavs",
      id: import_types.GameModeType.TeamScavengers,
      isGameMode: true,
      onLoad() {
        this.allowRenames = false;
      },
      onViewHuntPriority: 2,
      onViewHunt(user) {
        const game = this.room.scavgame;
        const team = game.getPlayerTeam(user);
        const player = this.playerTable[user.id];
        if (!player || !team) return;
        if (player.currentQuestion !== team.question - 1) player.currentQuestion = team.question - 1;
        if (team.completed) player.completed = true;
      },
      onSendQuestion(player) {
        const game = this.room.scavgame;
        const team = game.getPlayerTeam(player);
        if (!team) return;
        if (player.currentQuestion !== team.question - 1) player.currentQuestion = team.question - 1;
        if (team.completed) {
          player.completed = true;
          player.sendRoom("Your team has already completed the hunt!");
          return true;
        }
      },
      onConnect(user) {
        const player = this.playerTable[user.id];
        if (!player) return;
        const game = this.room.scavgame;
        const team = game.getPlayerTeam(player);
        if (team) {
          if (player.currentQuestion !== team.question - 1) player.currentQuestion = team.question - 1;
          if (team.completed) player.completed = true;
        }
      },
      onJoinPriority: 4,
      onJoin(user) {
        const game = this.room.scavgame;
        const team = game.getPlayerTeam(user);
        if (!team) {
          user.sendTo(this.room, "You are not allowed to join this scavenger hunt as you are not on any of the teams.");
          return true;
        }
      },
      onAfterLoadPriority: 4,
      onAfterLoad() {
        const game = this.room.scavgame;
        if (Object.keys(game.teams).length === 0) {
          throw new Chat.ErrorMessage("Teams have not been set up.");
        }
      },
      onCorrectAnswerPriority: 1,
      onCorrectAnswer(player, value) {
        const game = this.room.scavgame;
        if (player.currentQuestion + 1 < this.questions.length) {
          game.teamAnnounce(
            player,
            import_lib.Utils.html`<strong>${player.name}</strong> has gotten the correct answer (${value}) for question #${player.currentQuestion + 1}.`
          );
          game.advanceTeam(player);
          return false;
        }
      },
      onAnySubmit(player, value) {
        const game = this.room.scavgame;
        const team = game.getPlayerTeam(player);
        if (!team) return true;
        if (player.currentQuestion !== team.question - 1) player.currentQuestion = team.question - 1;
        if (team.completed) player.completed = true;
        if (player.completed) return;
        if (team.answers.includes(value)) return;
        game.teamAnnounce(player, import_lib.Utils.html`${player.name} has guessed "${value}".`);
        team.answers.push(value);
      },
      onCompletePriority: 2,
      onComplete(finish, player) {
        const game = this.room.scavgame;
        const team = game.getPlayerTeam(player);
        finish.name = team.name;
      },
      // workaround that gives the answer after verifying that completion should not be hidden
      onConfirmCompletion(player, time, blitz) {
        const game = this.room.scavgame;
        const team = game.getPlayerTeam(player);
        team.completed = true;
        team.question++;
        game.teamAnnounce(
          player,
          import_lib.Utils.html`<strong>${player.name}</strong> has gotten the correct answer for question #${player.currentQuestion}. Your team has completed the hunt!`
        );
      },
      onEnd() {
        const game = this.room.scavgame;
        for (const teamID in game.teams) {
          const team = game.teams[teamID];
          team.answers = [];
          team.question = 1;
          team.completed = false;
        }
      }
    }
  }
};
class ScavengerGameTemplate {
  constructor(room) {
    this.playerlist = null;
    this.timer = null;
    this.mod = [];
    this.room = room;
  }
  destroy(force) {
    if (this.timer) clearTimeout(this.timer);
    const game = this.room.getGame(import_scavengers.ScavengerHunt);
    if (force && game) game.onEnd(false);
    this.room.scavgame = null;
  }
  eliminate(userid) {
    if (!this.playerlist?.includes(userid)) return false;
    this.playerlist = this.playerlist.filter((pid) => pid !== userid);
    if (this.leaderboard) delete this.leaderboard.data[userid];
    return true;
  }
  announce(msg) {
    this.room.add(`|raw|<div class="broadcast-blue"><strong>${msg}</strong></div>`).update();
  }
}
const LoadGame = function(room, gameid) {
  let game = MODES[gameid];
  if (!game) return false;
  if (typeof game === "string") game = MODES[game];
  const base = new ScavengerGameTemplate(room);
  const scavgame = Object.assign(base, import_lib.Utils.deepClone(game));
  if (scavgame.leaderboard) {
    scavgame.leaderboard = new Leaderboard();
  }
  return scavgame;
};
const ScavMods = {
  LoadGame,
  twists: TWISTS,
  modes: MODES
};
//# sourceMappingURL=scavenger-games.js.map
