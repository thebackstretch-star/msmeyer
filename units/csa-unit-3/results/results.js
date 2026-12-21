/* Sends Unit 3 scores to Ms. Meyer's "U3 Results 27" Google Sheet.
   RESULTS_URL is the Apps Script web app URL (Deploy > Manage deployments > Web app URL).
   While it is empty, pages hide the Submit button and show only the email buttons. */
(function(){
  var RESULTS_URL = "https://script.google.com/macros/s/AKfycbyuGf3mJwU8kAOmcoriqMf0Vc9fpt3fU0FDiQewCAMKv4iokhMvdw_S2rCLIyfhNeR8Gw/exec";
  window.U3Results = {
    enabled: function(){ return /^https:\/\/script\.google\.com\//.test(RESULTS_URL); },
    send: function(payload){
      payload.page = location.pathname;
      return fetch(RESULTS_URL, {
        method: "POST",
        mode: "no-cors",
        headers: {"Content-Type": "text/plain;charset=utf-8"},
        body: JSON.stringify(payload)
      });
    }
  };
})();
