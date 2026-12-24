/* ============ Services — Chat (F15) ============
   Member switcher determines the author.
   System messages arrive via App.bus.               */

App.chat = {
  post(text) {
    const trip = App.trip();
    if (!trip) return;
    const member = App.activeMember();
    if (!trip.memberIds.includes(member.id)) {
      App.toast('Switch to a trip member first — ' + member.name + ' is not on this trip', 'red');
      return;
    }
    trip.messages.push({
      id: App.uid('msg_'), memberId: member.id, type: 'user', text, at: Date.now(),
    });
  },

  messages() { return (App.trip()?.messages) || []; },

  markRead() { App.state.ui.unread = 0; },
  unread() { return App.state.ui.unread; },
};
