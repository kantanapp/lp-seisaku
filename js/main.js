/* =========================================================
   main.js ― 株式会社gen ホームページ・LP制作LP
   ・SP追従バーの表示制御
   ・FAQ アコーディオン開閉
   ・お問い合わせフォーム（入力検証 → GAS へ直POST。Sheet保存＋通知）
   ・設定は js/lead-config.js（LEAD_ENDPOINT / SHARED_TOKEN / CASE_ID）
   ========================================================= */
(function () {
  'use strict';

  /* ---------- 1. SP追従バー：FVを過ぎたら表示 ---------- */
  var bar = document.getElementById('stickyBar');
  var hero = document.getElementById('hero');
  if (bar && hero && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      bar.classList.toggle('is-visible', !entries[0].isIntersecting);
    }, { rootMargin: '-40% 0px 0px 0px' });
    io.observe(hero);
  } else if (bar) {
    bar.classList.add('is-visible');
  }

  /* ---------- 2. FAQ アコーディオン ---------- */
  var faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(function (item) {
    var btn = item.querySelector('.faq-item__q');
    var ans = item.querySelector('.faq-item__a');
    if (!btn || !ans) return;
    btn.addEventListener('click', function () {
      var open = item.getAttribute('aria-open') === 'true';
      item.setAttribute('aria-open', String(!open));
      btn.setAttribute('aria-expanded', String(!open));
      ans.style.maxHeight = open ? '0px' : ans.scrollHeight + 'px';
    });
  });
  window.addEventListener('resize', function () {
    document.querySelectorAll('.faq-item[aria-open="true"] .faq-item__a').forEach(function (ans) {
      ans.style.maxHeight = ans.scrollHeight + 'px';
    });
  });

  /* ---------- 3. お問い合わせフォーム（入力検証 → GAS へ直POST） ---------- */
  var form = document.getElementById('assessForm');
  if (form) {
    var CFG = window.LEAD_CONFIG || {};
    var TEL = CFG.TEL || '098-911-8462';

    function container(id) { return document.getElementById('f-' + id); }
    function setError(id, on) { var c = container(id); if (c) c.classList.toggle('field--error', on); }
    function value(id) { var el = document.getElementById(id); return el ? el.value.trim() : ''; }

    var submitBtn = form.querySelector('button[type="submit"]');
    var submitLabel = submitBtn ? submitBtn.textContent : '';

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var name = value('name');
      var tel = value('tel');
      var email = value('email');
      var message = value('message');
      var agreeEl = document.getElementById('agree');
      var agreed = !!(agreeEl && agreeEl.checked);
      var hp = value('company'); // ハニーポット（人間は空）

      var nameOk = !!name;
      var telOk = /\d{9,}/.test(tel.replace(/[^\d]/g, ''));
      var emailOk = !email || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email); // 任意・入力時のみ形式チェック
      var messageOk = !!message;

      setError('name', !nameOk);
      setError('tel', !telOk);
      setError('email', !emailOk);
      setError('message', !messageOk);
      setError('agree', !agreed);

      if (!(nameOk && telOk && emailOk && messageOk && agreed)) {
        var firstErr = form.querySelector('.field--error');
        if (firstErr) firstErr.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }

      // LEAD_ENDPOINT 未設定なら mailto フォールバック（GAS 未デプロイ時の安全網）
      if (!CFG.LEAD_ENDPOINT) {
        console.warn('[lead] LEAD_ENDPOINT が未設定のため mailto にフォールバックします。');
        sendByMailto(name, tel, email, message);
        return;
      }

      setSubmitting(true);

      var payload = {
        token: CFG.SHARED_TOKEN || '',
        type: 'lead',
        hp: hp,
        lead: {
          name: name,
          tel: tel,
          email: email,
          message: message,
          agree: true,
          case_id: CFG.CASE_ID || '',
          ref: window.location.href
        }
      };

      // ★CORS回避: Content-Type は text/plain で JSON 文字列を送る（プリフライト回避）
      fetch(CFG.LEAD_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload)
      })
        .then(function (res) { return res.json(); })
        .then(function (data) {
          if (data && data.ok) {
            showDone();
            if (typeof gtag === 'function') gtag('event', 'generate_lead');
          } else {
            showError((data && data.error) || 'unknown');
          }
        })
        .catch(function () {
          showError('network');
        });
    });

    function setSubmitting(on) {
      if (!submitBtn) return;
      submitBtn.disabled = on;
      submitBtn.textContent = on ? '送信中…' : submitLabel;
    }

    function showDone() {
      var card = form.closest('.contact-card');
      if (card) {
        card.innerHTML =
          '<div class="contact-done">' +
          '<p class="contact-done__title">送信しました。ありがとうございます。</p>' +
          '<p class="contact-done__text">担当より折り返しご連絡いたします。<br>' +
          'お急ぎの場合は <a href="tel:' + TEL + '">' + TEL + '</a> までお電話ください。</p>' +
          '</div>';
      }
    }

    function showError(code) {
      setSubmitting(false);
      var existing = form.querySelector('.contact-form__error');
      if (existing) existing.remove();
      var box = document.createElement('p');
      box.className = 'contact-form__error';
      box.setAttribute('role', 'alert');
      box.style.cssText = 'margin:.75rem 0 0;padding:.75rem 1rem;border-radius:8px;background:#FBE9E7;color:#B0342A;font-size:.9rem;line-height:1.6';
      box.innerHTML =
        '送信に失敗しました。通信環境をご確認のうえ、もう一度お試しください。<br>' +
        '解決しない場合は <a href="tel:' + TEL + '">' + TEL + '</a> までお電話ください。';
      if (submitBtn) submitBtn.insertAdjacentElement('afterend', box);
    }

    function sendByMailto(name, tel, email, message) {
      var subject = '【HP・LP制作 無料相談・お問い合わせ】' + name + ' 様';
      var body =
        'お名前：' + name + '\n' +
        '電話番号：' + tel + '\n' +
        'メール：' + (email || '（未記入）') + '\n' +
        '\n--- ご相談内容 ---\n' + message + '\n\n' +
        '※株式会社gen ホームページ・LP制作ページのお問い合わせフォームから作成されました。';
      window.location.href =
        'mailto:' + (CFG.MAILTO_TO || 'gen@okigen.com') +
        '?subject=' + encodeURIComponent(subject) +
        '&body=' + encodeURIComponent(body);
      var card = form.closest('.contact-card');
      if (card) {
        card.innerHTML =
          '<div class="contact-done">' +
          '<p class="contact-done__title">メールソフトを起動しました</p>' +
          '<p class="contact-done__text">表示された内容をご確認のうえ、そのまま送信してください。<br>' +
          '起動しない場合は、お手数ですが <a href="tel:' + TEL + '">' + TEL + '</a> までお電話ください。</p>' +
          '</div>';
      }
    }
  }
})();
