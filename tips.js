// Tip jar on the front page. Fill in either name, or both. While both are empty, the tip jar stays hidden.
const CASHTAG = 'NaviOsHL';  // Cash App name without the $
const PAYPALME = ''; // the name after paypal.me/
const pay = {
  cashapp: CASHTAG && 'https://cash.app/$' + CASHTAG + '/1',
  paypal: PAYPALME && 'https://paypal.me/' + PAYPALME + '/1USD'
};
if (pay.cashapp || pay.paypal) {
  document.querySelectorAll('.tip:not(.clubtip)').forEach(e => { e.hidden = false; }); // list.js shows the one beside the sign-up
  document.querySelectorAll('[data-pay]').forEach(a => {
    if (pay[a.dataset.pay]) { a.href = pay[a.dataset.pay]; a.hidden = false; }
  });
}
