const socket = io();
const $ = (id) => document.getElementById(id);

let myTeam = null;
let announcementTimer = null;


function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}



socket.on('connect', () => {
  if (myTeam) join(myTeam); 
});

socket.on('disconnect', () => {
  $('status').textContent = 'Disconnected, retrying...';
  $('status').classList.remove('live');
});

socket.on('board:update', (board) => {
  $('status').textContent = `Live | ${board.viewers} online`;
  $('status').classList.add('live');
  renderChallenges(board);
  renderTeams(board.teams);
  renderFeed(board.feed);
});

socket.on('solve:announce', (solve) => {
  const lead = solve.firstBlood ? 'First blood! ' : '';
  $('announcement').textContent = `${lead}${solve.team} solved ${solve.challenge} (+${solve.points})`;
  $('announcement').hidden = false;
  clearTimeout(announcementTimer);
  announcementTimer = setTimeout(() => { $('announcement').hidden = true; }, 10000);
});


function join(name) {
  socket.emit('team:join', name, (reply) => {
    myTeam = reply.ok ? reply.name : null;
    $('join-form').hidden = reply.ok;
    $('playing-as').hidden = !reply.ok;
    $('playing-as').textContent = reply.ok ? `Playing as ${reply.name}` : '';
    $('join-message').textContent = reply.ok ? '' : reply.message;
  });
}

function submitFlag(challengeId, card) {
  const input = card.querySelector('input');
  socket.emit('flag:submit', challengeId, input.value, (reply) => {
    const result = card.querySelector('.result');
    result.textContent = reply.message;
    result.className = `result ${reply.ok ? 'good' : 'bad'}`;
  });
}

$('join-form').addEventListener('submit', (event) => {
  event.preventDefault();
  join($('team-name').value);
});



function buildCard(challenge) {
  const card = el('article', 'card');
  card.id = `challenge-${challenge.id}`;

  const meta = el('p', 'meta');
  meta.append(el('span', '', challenge.category), el('span', '', `${challenge.points} pts`));

  const form = el('form');
  const input = el('input');
  input.placeholder = 'flag{...}';
  input.autocomplete = 'off';
  input.required = true;
  input.setAttribute('aria-label', `Flag for ${challenge.title}`);
  form.append(input, el('button', '', 'Submit'));
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    submitFlag(challenge.id, card);
  });

  const result = el('p', 'result');
  result.setAttribute('role', 'status');

  card.append(
    meta,
    el('h3', '', challenge.title),
    el('p', 'prompt', challenge.prompt),
    el('code', '', challenge.clue),
    form,
    result,
    el('p', 'solves')
  );
  return card;
}

function renderChallenges({ challenges, teams }) {
  const me = teams.find((team) => team.name === myTeam);
  challenges.forEach((challenge) => {
    let card = $(`challenge-${challenge.id}`);
    if (!card) {
      card = buildCard(challenge);
      $('challenges').append(card);
    }
    card.classList.toggle('solved', Boolean(me && me.solved.includes(challenge.id)));
    card.querySelector('.solves').textContent = challenge.firstBlood
      ? `Solves: ${challenge.solveCount} | First blood: ${challenge.firstBlood}`
      : 'No solves yet';
  });
}

function renderTeams(teams) {
  $('no-teams').hidden = teams.length > 0;
  $('teams').replaceChildren(...teams.map((team, index) => {
    const row = el('tr', team.name === myTeam ? 'mine' : '');
    const name = el('td', 'name', team.name);
    if (!team.online) name.append(el('span', 'offline', ' (offline)'));
    row.append(
      el('td', '', index + 1),
      name,
      el('td', 'num', team.solved.length),
      el('td', 'num score', team.score)
    );
    return row;
  }));
}

function renderFeed(feed) {
  $('no-solves').hidden = feed.length > 0;
  $('feed').replaceChildren(...feed.map((solve) => {
    const item = el('li');
    item.append(
      el('time', '', new Date(solve.at).toLocaleTimeString()),
      el('strong', '', solve.team),
      ` solved ${solve.challenge} (+${solve.points})`
    );
    if (solve.firstBlood) item.append(' ', el('span', 'blood', 'First blood'));
    return item;
  }));
}