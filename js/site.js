{
  const $ = id => document.getElementById(id), S = window.SHOP, P = window.Packman;
  $('side').innerHTML = P.pose('side');
  // ---------- shop details ----------
  if (S.deliveryTime) { $('f-time').hidden = false; $('f-time').querySelector('p').textContent = S.deliveryTime; }
  if (S.returns) { $('f-ret').hidden = false; $('f-ret').querySelector('p').textContent = S.returns; }
  if (S.instagram) { $('ig').hidden = false; $('ig').href = 'https://instagram.com/' + encodeURIComponent(S.instagram); $('ig').textContent = '@' + S.instagram; }
  if (S.whatsapp) { $('wa').hidden = false; $('wa').href = 'https://wa.me/' + S.whatsapp; $('wa').textContent = 'WhatsApp'; }
}
