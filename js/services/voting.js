/* ============ Services — Voting (F16) ============
   Propose a place → group votes 👍/👎 → winners flow
   into the itinerary. Members vote via the switcher. */

App.voting = {
  create(placeId) {
    const trip = App.trip();
    if (!trip) return null;
    // only actual trip members may open votes
    if (!trip.memberIds.includes(App.state.activeMemberId)) {
      App.toast('Switch to a trip member first — ' + App.activeMember().name + ' is not on this trip', 'red');
      return null;
    }
    // one open vote per place
    if (trip.votes.some(v => v.placeId === placeId && v.status === 'open')) {
      App.toast('A vote for this place is already open', 'red');
      return null;
    }
    const place = App.placeById(placeId);
    const vote = {
      id: App.uid('vote_'), placeId, createdBy: App.state.activeMemberId,
      choices: {}, status: 'open', createdAt: Date.now(),
    };
    trip.votes.push(vote);
    App.bus.post('🗳️', App.activeMember().name + ' proposed ' + place.name +
      ' — vote in the Voting Room');
    return vote;
  },

  cast(voteId, choice) {
    const trip = App.trip();
    const vote = trip.votes.find(v => v.id === voteId);
    if (!vote || vote.status !== 'open') return;
    // only actual trip members may vote
    if (!trip.memberIds.includes(App.state.activeMemberId)) {
      App.toast('Switch to a trip member first — ' + App.activeMember().name + ' is not on this trip', 'red');
      return;
    }
    vote.choices[App.state.activeMemberId] = choice;
    // auto-close when every member has voted
    const allVoted = trip.memberIds.every(id => vote.choices[id]);
    if (allVoted) this.close(voteId);
  },

  close(voteId) {
    const trip = App.trip();
    const vote = trip.votes.find(v => v.id === voteId);
    if (!vote || vote.status !== 'open') return;
    const t = this.tally(vote);
    vote.status = t.yes > t.no ? 'won' : 'lost';
    const place = App.placeById(vote.placeId);
    App.bus.post(vote.status === 'won' ? '✅' : '❌',
      'Vote result — ' + place.name + ': ' + t.yes + '👍 / ' + t.no + '👎 — ' +
      (vote.status === 'won' ? 'WINS, add it to the itinerary' : 'loses, dropped from consideration'));
  },

  tally(vote) {
    let yes = 0, no = 0;
    for (const m of Object.values(vote.choices)) (m === 'yes' ? yes++ : no++);
    return { yes, no };
  },

  openVotes() { return (App.trip()?.votes || []).filter(v => v.status === 'open'); },
  hasVoted(vote, memberId) { return !!vote.choices[memberId]; },
};
