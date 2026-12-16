/* Sites de pulverização com drone - JS mínimo (ES2020, script clássico).
   Menu do celular, formulário que monta a mensagem do WhatsApp, barra fixa do WhatsApp.
   O site funciona sem este arquivo. */
(function () {
  'use strict';
  var doc = document;

  /* ---------- Menu ---------- */
  var cab = doc.querySelector('.cab');
  var botao = doc.querySelector('.menu-botao');
  var menu = doc.getElementById('menu');
  if (cab && botao && menu) {
    var rotulo = botao.querySelector('.menu-rotulo');
    var desk = window.matchMedia('(min-width: 64em)');
    botao.hidden = false;
    botao.setAttribute('aria-label', 'Abrir menu');

    var focaveis = function () {
      return [botao].concat(Array.prototype.slice.call(menu.querySelectorAll('a[href], button')));
    };
    var abrir = function () {
      cab.classList.add('menu-aberto');
      doc.body.classList.add('menu-aberto-pg');
      botao.setAttribute('aria-expanded', 'true');
      botao.setAttribute('aria-label', 'Fechar menu');
      if (rotulo) rotulo.textContent = 'Fechar';
      var primeiro = menu.querySelector('a[href]');
      if (primeiro) primeiro.focus();
    };
    var fechar = function (devolverFoco) {
      cab.classList.remove('menu-aberto');
      doc.body.classList.remove('menu-aberto-pg');
      botao.setAttribute('aria-expanded', 'false');
      botao.setAttribute('aria-label', 'Abrir menu');
      if (rotulo) rotulo.textContent = 'Menu';
      if (devolverFoco) botao.focus();
    };
    var aberto = function () { return cab.classList.contains('menu-aberto'); };

    botao.addEventListener('click', function () { aberto() ? fechar(true) : abrir(); });
    menu.addEventListener('click', function (ev) { if (ev.target.closest('a') && aberto()) fechar(false); });
    doc.addEventListener('keydown', function (ev) {
      if (!aberto()) return;
      if (ev.key === 'Escape') { ev.preventDefault(); fechar(true); return; }
      if (ev.key === 'Tab') {
        var f = focaveis();
        var i = f.indexOf(doc.activeElement);
        if (ev.shiftKey && (i <= 0)) { ev.preventDefault(); f[f.length - 1].focus(); }
        else if (!ev.shiftKey && i === f.length - 1) { ev.preventDefault(); f[0].focus(); }
      }
    });
    var aoMudar = function () { if (desk.matches && aberto()) fechar(false); };
    if (desk.addEventListener) desk.addEventListener('change', aoMudar); else if (desk.addListener) desk.addListener(aoMudar);
  }

  /* ---------- Formulário de orçamento ---------- */
  var form = doc.getElementById('form-orcamento');
  if (form) {
    var campo = function (id) { return doc.getElementById(id); };
    var cidade = campo('f-cidade');
    var outraCampo = campo('f-cidade-outra-campo');
    var outra = campo('f-cidade-outra');
    var erroGeral = campo('f-erro');
    var focoProgramado = false;
    var semJs = form.querySelector('[data-sem-js]');
    if (semJs) semJs.disabled = true;

    var mostrarOutra = function () {
      var sim = cidade && cidade.value === 'Outra';
      if (outraCampo) outraCampo.hidden = !sim;
      if (outra) { outra.required = sim; if (!sim) limpar(outra); }
    };

    var numeroArea = function (v) {
      v = String(v || '').trim().replace(/\s/g, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.');
      if (!/^\d+(\.\d+)?$/.test(v)) return NaN;
      return parseFloat(v);
    };

    var regra = function (el) {
      var v = (el.value || '').trim();
      if (el.required && !v) return el.getAttribute('data-erro') || 'Preencha este campo.';
      if (el.id === 'f-area' && v) {
        var n = numeroArea(v);
        if (isNaN(n)) return el.getAttribute('data-erro-formato');
        if (n <= 0) return el.getAttribute('data-erro');
      }
      return '';
    };
    var caixaErro = function (el) { return campo(el.id + '-erro'); };
    var marcar = function (el, msg) {
      var cx = caixaErro(el);
      el.setAttribute('aria-invalid', 'true');
      el.dataset.estado = 'invalido';
      if (cx) { cx.textContent = msg; cx.hidden = false; }
    };
    var limpar = function (el) {
      var cx = caixaErro(el);
      el.removeAttribute('aria-invalid');
      if (el.dataset.estado === 'invalido') el.dataset.estado = 'tocado';
      if (cx) { cx.textContent = ''; cx.hidden = true; }
    };
    var validar = function (el) {
      var msg = regra(el);
      if (msg) { marcar(el, msg); return false; }
      limpar(el); return true;
    };

    var validaveis = function () {
      return Array.prototype.slice.call(form.querySelectorAll('input[required], select[required], textarea[required]'))
        .filter(function (el) { return !el.closest('[hidden]'); });
    };

    form.addEventListener('focusout', function (ev) {
      var el = ev.target;
      if (!el.matches || !el.matches('input[type="text"], select, textarea')) return;
      if (!el.required && el.id !== 'f-area') return;
      el.dataset.tocado = '1';
      validar(el);
    });
    form.addEventListener('focusin', function (ev) {
      var el = ev.target;
      if (focoProgramado) { focoProgramado = false; return; }
      if (el.getAttribute && el.getAttribute('aria-invalid') === 'true') limpar(el);
    });
    form.addEventListener('input', function (ev) {
      var el = ev.target;
      if (el.getAttribute && el.getAttribute('aria-invalid') === 'true') limpar(el);
      if (erroGeral && !erroGeral.hidden) erroGeral.hidden = true;
    });
    form.addEventListener('change', function (ev) {
      if (ev.target === cidade) mostrarOutra();
      if (ev.target.tagName === 'SELECT' && ev.target.dataset.tocado) validar(ev.target);
    });
    mostrarOutra();

    var valor = function (nome) {
      var el = form.elements[nome];
      if (!el) return '';
      if (el.length && !el.tagName) { // RadioNodeList
        for (var i = 0; i < el.length; i++) if (el[i].checked) return el[i].value;
        return '';
      }
      return (el.value || '').trim();
    };

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var invalidos = validaveis().filter(function (el) { return !validar(el); });
      if (invalidos.length) {
        if (erroGeral) {
          erroGeral.textContent = invalidos.length === 1 ? 'Falta 1 campo. Confira o campo marcado.' : 'Faltam ' + invalidos.length + ' campos. Confira os campos marcados.';
          erroGeral.hidden = false;
        }
        focoProgramado = true;
        invalidos[0].focus();
        if (invalidos[0].scrollIntoView) invalidos[0].scrollIntoView({ block: 'center' });
        return;
      }
      var cid = valor('cidade') === 'Outra' ? valor('cidadeOutra') : valor('cidade');
      var area = numeroArea(valor('area'));
      var areaTxt = String(area).replace('.', ',');
      var linhas = [
        'Olá, vim pelo site da ' + (form.getAttribute('data-empresa') || '') + ' e quero um orçamento.',
        valor('nome') && 'Nome: ' + valor('nome'),
        cid && 'Cidade: ' + cid,
        valor('cultura') && 'Cultura: ' + valor('cultura'),
        areaTxt && 'Área: ' + areaTxt + ' ha',
        valor('servico') && 'Serviço: ' + valor('servico'),
        valor('quando') && 'Quando: ' + valor('quando'),
        valor('receita') && 'Receituário: ' + valor('receita'),
        valor('obs') && 'Obs: ' + valor('obs').replace(/\s+/g, ' ')
      ].filter(Boolean);
      var numero = form.getAttribute('data-whatsapp');
      location.href = 'https://wa.me/' + numero + '?text=' + encodeURIComponent(linhas.join('\n'));
    });
  }

  /* ---------- Barra fixa do WhatsApp: some quando o formulário está na tela ---------- */
  var barra = doc.querySelector('.barra-zap');
  if (barra && form && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (ents) {
      ents.forEach(function (e) { barra.classList.toggle('escondida', e.isIntersecting); });
    }, { threshold: 0.05 }).observe(form);
  }
  /* ---------- Mapa da região (Leaflet carregado só quando o mapa chega perto da tela) ---------- */
  var mapas = Array.prototype.slice.call(doc.querySelectorAll('.mapa[data-mapa]'));
  if (mapas.length) {
    var leafletPronto = null;
    var carregarLeaflet = function (el) {
      if (leafletPronto) return leafletPronto;
      leafletPronto = new Promise(function (ok, falha) {
        var css = doc.createElement('link');
        css.rel = 'stylesheet'; css.href = el.getAttribute('data-leaflet-css');
        doc.head.appendChild(css);
        var js = doc.createElement('script');
        js.src = el.getAttribute('data-leaflet-js');
        js.onload = function () { ok(window.L); };
        js.onerror = falha;
        doc.head.appendChild(js);
      });
      return leafletPronto;
    };
    var montar = function (el) {
      Promise.all([carregarLeaflet(el), fetch(el.getAttribute('data-mapa')).then(function (r) { return r.json(); })])
        .then(function (res) { desenhar(el, res[0], res[1]); })
        .catch(function (err) {
          el.classList.remove('mapa-ativo');
          var lista = el.querySelector('.mapa-lista');
          if (lista) lista.classList.remove('mapa-lista-oculta');
          var palco = el.querySelector('.mapa-palco');
          if (palco) palco.remove();
          if (window.console) console.warn('Mapa indisponível; ficou a lista de cidades.', err);
        });
    };
    var desenhar = function (el, L, geo) {
      var cor = el.getAttribute('data-cor') || '#1F5130';
      var destaque = el.getAttribute('data-destaque');
      var raio = Number(el.getAttribute('data-raio')) || 0;
      el.classList.add('mapa-ativo');
      var lista = el.querySelector('.mapa-lista');
      var palco = doc.createElement('div');
      palco.className = 'mapa-palco';
      el.appendChild(palco);
      var mapa = L.map(palco, { scrollWheelZoom: false, keyboard: true, attributionControl: true });
      var satelite = el.getAttribute('data-estilo') === 'satelite';
      if (satelite) {
        L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
          maxZoom: 18,
          attribution: 'Imagens &copy; Esri, Maxar, Earthstar Geographics'
        }).addTo(mapa);
        L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}', {
          maxZoom: 18,
          attribution: 'Rótulos &copy; Esri'
        }).addTo(mapa);
      } else {
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 18,
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        }).addTo(mapa);
      }
      var linha = satelite ? '#F3F6EC' : cor;
      var camada = L.geoJSON(geo, {
        style: function (f) {
          var p = f.properties || {};
          var forte = p.base || (destaque && p.nome === destaque);
          return { color: linha, weight: forte ? 3 : 1.5, fillColor: cor, fillOpacity: forte ? 0.4 : 0.2 };
        },
        onEachFeature: function (f, camadaF) {
          var p = f.properties || {};
          camadaF.bindTooltip(p.nome + '-' + p.uf + (p.base ? ' (base)' : ''), { sticky: true });
          if (p.url) camadaF.on('click', function () { location.href = p.url; });
        }
      }).addTo(mapa);
      var limites = camada.getBounds();
      mapa.fitBounds(limites, { padding: [16, 16] });
      geo.features.forEach(function (f) {
        var p = f.properties || {};
        if (!p.base || !p.centro) return;
        var centro = [p.centro[1], p.centro[0]];
        L.circleMarker(centro, { radius: 7, color: '#fff', weight: 2, fillColor: cor, fillOpacity: 1 })
          .addTo(mapa)
          .bindTooltip(p.nome + ' (base)', { permanent: true, direction: 'right', className: 'mapa-rotulo' });
        if (raio) {
          var c = L.circle(centro, { radius: raio * 1000, color: linha, weight: 1.5, dashArray: '6 6', fill: false, interactive: false }).addTo(mapa);
          L.tooltip({ permanent: true, direction: 'top', className: 'mapa-rotulo' })
            .setLatLng([centro[0] + raio / 111, centro[1]])
            .setContent('raio de ' + raio + ' km a partir de ' + p.nome).addTo(mapa);
          limites.extend(L.latLng(centro).toBounds(raio * 2000));
        }
      });
      mapa.fitBounds(limites, { padding: [16, 16] });
      var ativarZoom = function () { mapa.scrollWheelZoom.enable(); };
      mapa.on('click focus', ativarZoom);
      palco.addEventListener('mouseleave', function () { mapa.scrollWheelZoom.disable(); });
      if (lista) lista.classList.add('mapa-lista-oculta');
    };
    if ('IntersectionObserver' in window) {
      var obs = new IntersectionObserver(function (ents) {
        ents.forEach(function (e) { if (e.isIntersecting) { obs.unobserve(e.target); montar(e.target); } });
      }, { rootMargin: '300px 0px' });
      mapas.forEach(function (m) { obs.observe(m); });
    } else mapas.forEach(montar);
  }
})();
