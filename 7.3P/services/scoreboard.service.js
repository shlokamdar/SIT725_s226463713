
const challenges = require('../data/challenges');

const FIRST_BLOOD_BONUS = 25;
const FEED_LENGTH = 8;

const teams = new Map(); 
const solves = []; 

function joinTeam(rawName) {
  const name = typeof rawName === 'string' ? rawName.trim() : '';
  if (name.length < 2 || name.length > 20) {
    return { ok: false, message: 'Team name must be 2 to 20 characters.' };
  }

  const key = name.toLowerCase();
  const existing = teams.get(key);
  if (existing && existing.online) {
    return { ok: false, message: `${existing.name} is already playing.` };
  }
  if (existing) {
    existing.online = true; 
    return { ok: true, key, name: existing.name };
  }

  teams.set(key, { name, score: 0, solved: [], lastSolveAt: 0, online: true });
  return { ok: true, key, name };
}

function leaveTeam(key) {
  const team = teams.get(key);
  if (team) team.online = false;
}

function submitFlag(key, challengeId, rawFlag) {
  const team = teams.get(key);
  if (!team) return { ok: false, message: 'Join with a team name first.' };

  const challenge = challenges.find((c) => c.id === challengeId);
  if (!challenge) return { ok: false, message: 'Unknown challenge.' };
  if (team.solved.includes(challenge.id)) {
    return { ok: false, message: 'Your team has already solved this one.' };
  }

  const flag = typeof rawFlag === 'string' ? rawFlag.trim() : '';
  if (flag !== challenge.flag) return { ok: false, message: 'Incorrect flag. Try again.' };

  const firstBlood = !solves.some((s) => s.challengeId === challenge.id);
  const points = challenge.points + (firstBlood ? FIRST_BLOOD_BONUS : 0);
  const solve = {
    team: team.name,
    challengeId: challenge.id,
    challenge: challenge.title,
    points,
    firstBlood,
    at: Date.now(),
  };

  team.score += points;
  team.solved.push(challenge.id);
  team.lastSolveAt = solve.at;
  solves.unshift(solve);

  return { ok: true, message: `Correct! +${points} points.`, solve };
}

function getBoard() {
  return {
    teams: [...teams.values()]
      .sort((a, b) => b.score - a.score || a.lastSolveAt - b.lastSolveAt)
      .map(({ name, score, solved, online }) => ({ name, score, solved, online })),
    challenges: challenges.map(({ flag, ...visible }) => {
      const solvedBy = solves.filter((s) => s.challengeId === visible.id);
      const first = solvedBy.find((s) => s.firstBlood);
      return { ...visible, solveCount: solvedBy.length, firstBlood: first ? first.team : null };
    }),
    feed: solves.slice(0, FEED_LENGTH),
  };
}

module.exports = { joinTeam, leaveTeam, submitFlag, getBoard };
