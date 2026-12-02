(() => {
  const openAt = Date.parse('2026-12-02T09:00:00-07:00');
  const closeAt = Date.parse('2026-12-16T09:00:00-07:00');
  let clockOffset = 0, previous;
  function update() {
    const now = Date.now() + clockOffset;
    const state = now < openAt ? 'upcoming' : now < closeAt ? 'open' : 'closed';
    if (state === previous) return;
    previous = state;
    const released = state !== 'upcoming';
    const image = document.getElementById('gpstar-promo');
    image.src = released ? 'gpstar-roundtable/episode-out-now.jpg' : 'gpstar-roundtable/episode-coming.jpg';
    image.alt = `A Very Merry GPStar Roundtable with the GPStar team and giveaway — ${released ? 'out now' : 'coming December 2, 2026'}`;
    document.getElementById('gpstar-status').textContent = released ? 'Holiday special / Out now' : 'Coming December 2 / 9 a.m. MST';
    document.getElementById('gpstar-release').textContent = released ? 'Our year-end special is out now. Pull up a chair at the bench.' : 'Premieres December 2, 2026 at 9 a.m. MST.';
    document.getElementById('gpstar-listen').textContent = released ? 'Listen to the holiday special' : 'Catch up before the special';
    document.getElementById('giveaway-link').textContent = state === 'open' ? 'Enter the giveaway' : state === 'closed' ? 'Giveaway details · Closed' : 'Giveaway details';
    document.getElementById('giveaway-timing').textContent = state === 'open' ? 'Entries are open! Enter before December 16, 2026 at 9 a.m. MST.' : state === 'closed' ? 'This giveaway closed December 16, 2026 at 9 a.m. MST. Thanks for joining us!' : 'Entries open December 2, 2026 at 9 a.m. MST and close December 16 at 9 a.m. MST.';
  }
  async function syncClock() {
    try {
      const response = await fetch('/gpstar-release.js', {method:'HEAD',cache:'no-store'});
      const serverTime = Date.parse(response.headers.get('Date'));
      if (Number.isFinite(serverTime)) clockOffset = serverTime - Date.now();
    } catch { /* Device time is a fallback for the artwork, never entry eligibility. */ }
    update();
  }
  update(); syncClock();
  setInterval(update,1000);
  setInterval(syncClock,60000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncClock();});
})();
