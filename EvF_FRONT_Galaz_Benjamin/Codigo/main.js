'use strict';

/* UTILIDADES GENERALES*/
function showToast(msg, type = 'info') {
  const prev = document.getElementById('lc-toast');
  if (prev) prev.remove();

  const icons = {
    success: 'bi-check-circle-fill',
    error:   'bi-x-circle-fill',
    info:    'bi-info-circle-fill'
  };

  const toast = document.createElement('div');
  toast.id = 'lc-toast';
  toast.className = `toast-lc ${type}`;
  toast.setAttribute('role', 'alert');
  toast.setAttribute('aria-live', 'assertive');
  toast.innerHTML = `<i class="bi ${icons[type] || icons.info}" aria-hidden="true"></i>${msg}`;
  document.body.appendChild(toast);

  requestAnimationFrame(() => requestAnimationFrame(() => toast.classList.add('show')));
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 350);
  }, 3500);
}

function showLoader() { document.querySelectorAll('.api-loader').forEach(el => el.classList.add('visible')); }
function hideLoader() { document.querySelectorAll('.api-loader').forEach(el => el.classList.remove('visible')); }


/* MANEJO DE ERRORES DE FORMULARIO*/
function setError(inputEl, errEl, msg) {
  inputEl.classList.add('is-invalid');
  inputEl.classList.remove('is-valid');
  inputEl.setAttribute('aria-invalid', 'true');
  if (errEl) { errEl.textContent = msg; errEl.style.display = 'block'; }
}

function clearError(inputEl, errEl) {
  inputEl.classList.remove('is-invalid');
  inputEl.setAttribute('aria-invalid', 'false');
  if (errEl) { errEl.textContent = ''; errEl.style.display = 'none'; }
}

function setValid(inputEl, errEl) {
  inputEl.classList.add('is-valid');
  inputEl.classList.remove('is-invalid');
  inputEl.setAttribute('aria-invalid', 'false');
  if (errEl) { errEl.style.display = 'none'; }
}


/* NAVEGACIÓN (Scroll y activacion de secciones)*/
function scrollToSection(targetId) {
  const target = document.getElementById(targetId);
  if (!target) return;
  const navHeight = document.querySelector('.navbar-lc')?.offsetHeight ?? 70;
  const top = target.getBoundingClientRect().top + window.scrollY - navHeight - 12;
  window.scrollTo({ top, behavior: 'smooth' });
}

function activateTab(tabName) {
  const btn = document.querySelector(`.stab-btn[data-tab="${tabName}"]`);
  if (btn) btn.click();
}

function initNavLinks() {
  document.querySelectorAll('[data-nav]').forEach(link => {
    link.addEventListener('click', e => {
      const href = link.getAttribute('href');
      if (!href || !href.startsWith('#')) return;

      e.preventDefault();

      const targetId  = href.slice(1);
      const tabToOpen = link.dataset.activateTab;

      if (tabToOpen) activateTab(tabToOpen);
      scrollToSection(targetId);

      const navCollapse = document.getElementById('navPrincipal');
      if (navCollapse && navCollapse.classList.contains('show')) {
        document.querySelector('.navbar-toggler')?.click();
      }

      document.querySelectorAll('.navbar-lc .nav-link').forEach(nl => nl.classList.remove('active'));
      const navLink = document.querySelector(`.navbar-lc .nav-link[href="${href}"]`);
      if (navLink) navLink.classList.add('active');
    });
  });
}


/* TARJETAS DE LICITACIÓN*/
function initLicCards() {
  document.querySelectorAll('.lic-card[data-ticket]').forEach(card => {
    const activate = () => {
      const ticket = card.dataset.ticket;
      const href   = card.dataset.href || '#seccion-busqueda';

      activateTab('licitaciones');

      const ticketInput = document.getElementById('f-ticket');
      if (ticketInput && ticket) {
        ticketInput.value = ticket;
        clearError(ticketInput, document.getElementById('err-ticket'));
        ticketInput.classList.add('is-valid');
      }

      scrollToSection(href.slice(1));
      showToast(`Ticket ${ticket} cargado en el buscador`, 'info');
    };

    card.addEventListener('click', activate);
    card.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activate(); }
    });
    card.style.cursor = 'pointer';
  });
}

/* TABS DE BÚSQUEDA*/
function initSearchTabs() {
  const tabs   = document.querySelectorAll('.stab-btn');
  const panels = document.querySelectorAll('.stab-panel');

  tabs.forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.tab;

      tabs.forEach(t => {
        const active = t === btn;
        t.classList.toggle('active', active);
        t.setAttribute('aria-selected', String(active));
      });

      panels.forEach(p => {
        const show = p.dataset.panel === target;
        p.hidden = !show;
        p.setAttribute('aria-hidden', String(!show));
      });
    });

    btn.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); btn.click(); }
    });
  });
}


/* VALIDACIÓN DE RUT*/
function cleanRUT(raw) {
  return raw.replace(/[^0-9kK]/g, '').toUpperCase();
}

function formatRUT(raw) {
  if (raw.length <= 1) return raw;
  const dv   = raw.slice(-1);
  let   body = raw.slice(0, -1);
  body = body.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${body}-${dv}`;
}

function validarRUT(raw) {
  if (raw.length < 2) return false;
  const dv   = raw.slice(-1).toUpperCase();
  const body = raw.slice(0, -1);
  if (!/^\d+$/.test(body)) return false;

  let sum = 0, mul = 2;
  for (let i = body.length - 1; i >= 0; i--) {
    sum += parseInt(body[i], 10) * mul;
    mul = mul === 7 ? 2 : mul + 1;
  }
  const rem    = sum % 11;
  const exp    = 11 - rem;
  const dvCalc = exp === 11 ? '0' : exp === 10 ? 'K' : String(exp);
  return dv === dvCalc;
}

function renderRUTIndicator(raw) {
  const container = document.getElementById('rut-indicator');
  if (!container) return;

  if (raw.length === 0) { container.innerHTML = ''; return; }

  const hasFullDV = raw.length >= 8;
  const body      = hasFullDV ? raw.slice(0, -1) : raw;
  const dv        = hasFullDV ? raw.slice(-1)    : '';

  let html = '';

  for (let i = 0; i < body.length; i++) {
    const fromRight = body.length - 1 - i;
    html += `<span class="rid-box filled" title="Dígito ${i + 1}">${body[i]}</span>`;
    if (fromRight > 0 && fromRight % 3 === 0) {
      html += `<span class="rid-dot" aria-hidden="true">.</span>`;
    }
  }

  if (hasFullDV) {
    const isValid = validarRUT(raw);
    html += `<span class="rid-sep" aria-hidden="true">-</span>`;
    html += `<span class="rid-box ${isValid ? 'valid' : 'invalid'}" title="Dígito verificador">${dv}</span>`;
    html += isValid
      ? `<span class="rid-status ok" aria-hidden="true"><i class="bi bi-check-circle-fill"></i> RUT válido</span>`
      : `<span class="rid-status err" aria-hidden="true"><i class="bi bi-x-circle-fill"></i> Dígito verificador incorrecto</span>`;
  } else {
    const remaining = 8 - raw.length;
    html += `<span class="rid-sep" aria-hidden="true">-</span>`;
    html += `<span class="rid-box" title="Dígito verificador (pendiente)">?</span>`;
    if (remaining > 0) {
      html += `<span class="rid-status tip" aria-hidden="true">Faltan ~${remaining} dígito${remaining !== 1 ? 's' : ''}</span>`;
    }
  }

  container.innerHTML = html;
}

/* VALIDACIÓN DE CAMPOS(caracteres y fechas)*/
function restrictChars(input, allowed, transform) {
  input.addEventListener('keydown', e => {
    const special = ['Backspace', 'Delete', 'Tab', 'Escape', 'Enter',
                     'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown',
                     'Home', 'End', 'F1','F2','F3','F4','F5'];
    if (special.includes(e.key) || e.ctrlKey || e.metaKey) return;
    if (!allowed.test(e.key)) e.preventDefault();
  });

  input.addEventListener('paste', e => {
    e.preventDefault();
    const pasted = (e.clipboardData || window.clipboardData).getData('text');
    const clean  = [...pasted].filter(ch => allowed.test(ch)).join('');
    const value  = transform ? transform(clean) : clean;
    const start  = input.selectionStart;
    const end    = input.selectionEnd;
    input.value  = input.value.slice(0, start) + value + input.value.slice(end);
    input.selectionStart = input.selectionEnd = start + value.length;
    input.dispatchEvent(new Event('input'));
  });
}

function validarFecha(str) {
  if (!str) return true;
  if (!/^\d{8}$/.test(str)) return 'Usa el formato DDMMAAAA (8 dígitos, ej: 14062025).';

  const dd = parseInt(str.slice(0, 2), 10);
  const mm = parseInt(str.slice(2, 4), 10);
  const aa = parseInt(str.slice(4, 8), 10);

  if (mm < 1 || mm > 12) return `Mes inválido (${mm}). Debe ser entre 01 y 12.`;
  if (dd < 1 || dd > 31) return `Día inválido (${dd}). Debe ser entre 01 y 31.`;
  if (aa < 2000 || aa > 2100) return `Año fuera de rango. Usa un año entre 2000 y 2100.`;

  const diasPorMes = [0, 31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  if (dd > diasPorMes[mm]) return `El mes ${mm} no tiene ${dd} días.`;

  return true;
}

/* FORMULARIO LICITACIONES*/
function initFormLicitaciones() {
  const form     = document.getElementById('form-licitaciones');
  if (!form) return;

  const inFecha  = document.getElementById('f-fecha');
  const inTicket = document.getElementById('f-ticket');
  const errFecha = document.getElementById('err-fecha');
  const errTick  = document.getElementById('err-ticket');

  restrictChars(inFecha, /[0-9]/);
  inFecha.addEventListener('input', () => {
    inFecha.value = inFecha.value.replace(/\D/g, '').slice(0, 8);
    clearError(inFecha, errFecha);
  });

  restrictChars(inTicket, /[A-Za-z0-9\-]/);
  inTicket.addEventListener('input', () => {
    inTicket.value = inTicket.value.replace(/[^A-Za-z0-9\-]/g, '').toUpperCase().slice(0, 20);
    clearError(inTicket, errTick);
  });

  inFecha.addEventListener('blur', () => {
    const v = inFecha.value;
    if (!v) return;
    const result = validarFecha(v);
    result !== true ? setError(inFecha, errFecha, result) : setValid(inFecha, errFecha);
  });

  inTicket.addEventListener('blur', () => {
    const v = inTicket.value.trim();
    if (!v) return;
    v.length < 3
      ? setError(inTicket, errTick, 'El ticket debe tener al menos 3 caracteres.')
      : setValid(inTicket, errTick);
  });

  form.addEventListener('submit', e => {
    e.preventDefault();
    let valid = true;

    const fechaResult = validarFecha(inFecha.value);
    if (inFecha.value && fechaResult !== true) {
      setError(inFecha, errFecha, fechaResult);
      valid = false;
    }

    if (inTicket.value.trim() && inTicket.value.trim().length < 3) {
      setError(inTicket, errTick, 'El ticket debe tener al menos 3 caracteres.');
      valid = false;
    }

    const fecha  = inFecha.value.trim();
    const estado = document.getElementById('f-estado').value;
    const ticket = inTicket.value.trim();

    if (!fecha && !estado && !ticket) {
      setError(inFecha, errFecha, 'Ingresa al menos un criterio de búsqueda.');
      inFecha.focus();
      showToast('Ingresa al menos un criterio de búsqueda', 'error');
      return;
    }

    if (!valid) {
      const firstErr = form.querySelector('.is-invalid');
      if (firstErr) firstErr.focus();
      showToast('Revisa los campos marcados', 'error');
      return;
    }

    showLoader();
    showToast('Buscando licitaciones…', 'info');
    setTimeout(() => {
      hideLoader();
      showToast('✓ Búsqueda completada – redirigiendo a resultados', 'success');
    }, 1400);
  });

  form.addEventListener('reset', () => {
    setTimeout(() => {
      [inFecha, inTicket].forEach(el => {
        el.classList.remove('is-invalid', 'is-valid');
        el.removeAttribute('aria-invalid');
      });
      if (errFecha) { errFecha.textContent = ''; errFecha.style.display = 'none'; }
      if (errTick)  { errTick.textContent  = ''; errTick.style.display  = 'none'; }
    }, 0);
  });
}


/* FORMULARIO PROOVEDOR*/
function initFormProveedor() {
  const form   = document.getElementById('form-proveedor');
  if (!form) return;

  const inRut  = document.getElementById('f-rut');
  const errRut = document.getElementById('err-rut');

  inRut.addEventListener('keydown', e => {
    const special = ['Backspace', 'Delete', 'Tab', 'Escape', 'Enter',
                     'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown',
                     'Home', 'End'];
    if (special.includes(e.key) || e.ctrlKey || e.metaKey) return;
    if (!/[0-9kK]/.test(e.key)) e.preventDefault();
  });

  inRut.addEventListener('input', () => {
    const cursorPos = inRut.selectionStart;
    const prevLen   = inRut.value.length;
    const raw       = cleanRUT(inRut.value).slice(0, 9);

    inRut.value = raw.length > 1 ? formatRUT(raw) : raw;

    const diff = inRut.value.length - prevLen;
    inRut.setSelectionRange(cursorPos + diff, cursorPos + diff);

    clearError(inRut, errRut);
    inRut.classList.remove('is-valid');
    renderRUTIndicator(raw);
  });

  inRut.addEventListener('paste', e => {
    e.preventDefault();
    const raw    = cleanRUT((e.clipboardData || window.clipboardData).getData('text')).slice(0, 9);
    inRut.value  = raw.length > 1 ? formatRUT(raw) : raw;
    renderRUTIndicator(raw);
    inRut.dispatchEvent(new Event('input'));
  });

  inRut.addEventListener('blur', () => {
    const raw = cleanRUT(inRut.value);
    if (!raw) return;

    if (raw.length < 8) {
      setError(inRut, errRut, 'El RUT debe tener al menos 7 dígitos + dígito verificador.');
      return;
    }
    if (!validarRUT(raw)) {
      setError(inRut, errRut, 'El dígito verificador no es correcto para este RUT.');
    } else {
      setValid(inRut, errRut);
      clearError(inRut, null);
      inRut.classList.add('is-valid');
    }
  });

  form.addEventListener('submit', e => {
    e.preventDefault();
    const raw = cleanRUT(inRut.value);

    if (!raw) {
      setError(inRut, errRut, 'Por favor ingresa un RUT para buscar.');
      inRut.focus();
      showToast('Ingresa un RUT para buscar', 'error');
      return;
    }

    if (raw.length < 8) {
      setError(inRut, errRut, 'El RUT es demasiado corto. Revísalo.');
      inRut.focus();
      showToast('RUT incompleto', 'error');
      return;
    }

    if (!validarRUT(raw)) {
      setError(inRut, errRut, `El dígito verificador "${raw.slice(-1)}" no corresponde a este RUT.`);
      inRut.focus();
      showToast('Dígito verificador incorrecto', 'error');
      return;
    }

    showLoader();
    showToast(`Buscando proveedor RUT ${inRut.value}…`, 'info');
    setTimeout(() => {
      hideLoader();
      showToast(`✓ Proveedor encontrado para ${inRut.value}`, 'success');
    }, 1400);
  });
}


/* CONTADORES ANIMADOS*/
function animateCount(el, to, suffix) {
  const duration = 1800;
  const start    = performance.now();

  (function step(now) {
    const p    = Math.min((now - start) / duration, 1);
    const ease = p === 1 ? 1 : 1 - Math.pow(2, -10 * p);
    el.textContent = Math.round(to * ease).toLocaleString('es-CL') + suffix;
    if (p < 1) requestAnimationFrame(step);
  })(start);
}

function initCounters() {
  const els = document.querySelectorAll('[data-count]');
  if (!els.length) return;

  const obs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el     = entry.target;
      animateCount(el, parseInt(el.dataset.count, 10), el.dataset.suffix || '');
      obs.unobserve(el);
    });
  }, { threshold: 0.4 });

  els.forEach(el => obs.observe(el));
}

/* COMPORTAMIENTO DE NAVBAR (Sombra scroll, etc)*/
function initNavbarBehavior() {
  const nav = document.querySelector('.navbar-lc');
  if (!nav) return;

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      nav.style.boxShadow = window.scrollY > 10
        ? '0 2px 18px rgba(0,0,0,.12)'
        : '0 1px 4px rgba(0,0,0,.06)';
      ticking = false;
    });
  });

  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.navbar-lc .nav-link[href^="#"]');

  const secObs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const id = entry.target.id;
      navLinks.forEach(nl => {
        nl.classList.remove('active');
        if (nl.getAttribute('href') === `#${id}`) nl.classList.add('active');
      });
    });
  }, { rootMargin: '-30% 0px -60% 0px' });

  sections.forEach(s => secObs.observe(s));
}

/* ACCESIILIDAD TOPBAR*/
const FONT_LEVELS = [
  { key: 'sm', ariaLabel: 'Fuente pequeña',     badgeSize: '.7rem'  },
  { key: 'md', ariaLabel: 'Fuente normal',       badgeSize: '.8rem'  },
  { key: 'lg', ariaLabel: 'Fuente grande',       badgeSize: '.95rem' },
  { key: 'xl', ariaLabel: 'Fuente extra grande', badgeSize: '1.1rem' },
];
const FONT_DEFAULT_IDX = 1;

function applyFont(idx) {
  const level = FONT_LEVELS[idx];
  document.documentElement.setAttribute('data-font', level.key);
  localStorage.setItem('lc-font', String(idx));

  const badge = document.getElementById('font-level-badge');
  if (badge) {
    badge.style.fontSize = level.badgeSize;
    badge.style.color    = '#fff';
    badge.setAttribute('aria-label', `Tamaño de fuente actual: ${level.ariaLabel}`);
  }

  const btnDec = document.getElementById('ctrl-font-dec');
  const btnInc = document.getElementById('ctrl-font-inc');
  if (btnDec) { btnDec.disabled = idx <= 0; btnDec.style.opacity = idx <= 0 ? '.4' : '1'; }
  if (btnInc) { btnInc.disabled = idx >= FONT_LEVELS.length - 1; btnInc.style.opacity = idx >= FONT_LEVELS.length - 1 ? '.4' : '1'; }
}

function applyDark(isDark) {
  document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
  localStorage.setItem('lc-dark', isDark ? '1' : '0');

  const btn = document.getElementById('ctrl-dark');
  if (!btn) return;

  if (isDark) {
    btn.innerHTML = '<i class="bi bi-sun-fill" aria-hidden="true"></i><span class="d-none d-sm-inline"> Claro</span>';
    btn.setAttribute('aria-label', 'Desactivar modo nocturno – cambiar a modo claro');
    btn.setAttribute('aria-pressed', 'true');
    btn.classList.add('is-active');
  } else {
    btn.innerHTML = '<i class="bi bi-moon-fill" aria-hidden="true"></i><span class="d-none d-sm-inline"> Nocturno</span>';
    btn.setAttribute('aria-label', 'Activar modo nocturno');
    btn.setAttribute('aria-pressed', 'false');
    btn.classList.remove('is-active');
  }
}

function resetAccessibility() {
  applyFont(FONT_DEFAULT_IDX);
  applyDark(false);
  localStorage.removeItem('lc-font');
  localStorage.removeItem('lc-dark');
  showToast('✓ Configuración restablecida', 'success');
}

function initAccessibilityControls() {
  const savedFontIdx = parseInt(localStorage.getItem('lc-font') ?? String(FONT_DEFAULT_IDX), 10);
  const savedDark    = localStorage.getItem('lc-dark') === '1';

  let currentFontIdx = Number.isNaN(savedFontIdx) ? FONT_DEFAULT_IDX
                     : Math.min(Math.max(savedFontIdx, 0), FONT_LEVELS.length - 1);

  applyFont(currentFontIdx);
  applyDark(savedDark);

  document.getElementById('ctrl-font-dec')?.addEventListener('click', () => {
    if (currentFontIdx <= 0) return;
    applyFont(--currentFontIdx);
    showToast(`Fuente: ${FONT_LEVELS[currentFontIdx].ariaLabel}`, 'info');
  });

  document.getElementById('ctrl-font-inc')?.addEventListener('click', () => {
    if (currentFontIdx >= FONT_LEVELS.length - 1) return;
    applyFont(++currentFontIdx);
    showToast(`Fuente: ${FONT_LEVELS[currentFontIdx].ariaLabel}`, 'info');
  });

  let isDark = savedDark;
  document.getElementById('ctrl-dark')?.addEventListener('click', () => {
    isDark = !isDark;
    applyDark(isDark);
    showToast(isDark ? '🌙 Modo nocturno activado' : '☀️ Modo claro activado', 'info');
  });

  document.getElementById('ctrl-reset')?.addEventListener('click', () => {
    currentFontIdx = FONT_DEFAULT_IDX;
    isDark = false;
    resetAccessibility();
  });

  document.addEventListener('keydown', e => {
    if (e.altKey && e.key.toLowerCase() === 'd') {
      e.preventDefault();
      isDark = !isDark;
      applyDark(isDark);
      showToast(isDark ? '🌙 Modo nocturno activado' : '☀️ Modo claro activado', 'info');
    }
  });
}

/* INICIALIZACIÓN*/
document.addEventListener('DOMContentLoaded', () => {
  initAccessibilityControls();
  initNavLinks();
  initSearchTabs();
  initFormLicitaciones();
  initFormProveedor();
  initLicCards();
  initCounters();
  initNavbarBehavior();
});
