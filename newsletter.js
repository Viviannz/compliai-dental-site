// Sign-up box for the weekly scenario email. See README.
(function () {
  document.querySelectorAll('form[data-signup]').forEach(function (form) {
    var button = form.querySelector('button');
    var status = form.querySelector('.status');
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      button.disabled = true;
      status.textContent = 'Sending…';
      fetch('/api/newsletter/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: form.email.value, website: form.website.value })
      }).then(function (res) {
        if (res.ok) {
          form.querySelector('.row').hidden = true;
          form.querySelector('label').hidden = true;
          status.textContent = 'Nearly there. Check your inbox and click the link to confirm.';
          return;
        }
        status.textContent =
          res.status === 400 ? 'Please check the email address and try again.' :
          res.status === 429 ? 'Too many tries. Please wait a minute and try again.' :
          'Sorry, that did not work. Please try again later, or email support@dentalamplify.com.';
      }).catch(function () {
        status.textContent = 'Sorry, we could not connect. Please try again.';
      }).then(function () {
        button.disabled = false;
      });
    });
  });
})();
