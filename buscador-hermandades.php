<?php // include 'includes/header.php'; ?>
<!doctype html>
<html lang="es-ES">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Buscador de Hermandades — CoRe Legacy</title>
  <meta name="description" content="Encuentra hermandades que reclutan en CoRe Legacy: filtra por facción, enfoque PvE/PvP, horario de raid, rol y clase. Copia el susurro directo del oficial conectado y únete hoy." />
  <meta name="keywords" content="buscador de hermandades wow, hermandades wotlk 3.3.5a, guild finder core legacy, reclutamiento hermandades español, raid horario hermandad wow, unirse hermandad wotlk" />
  <meta name="robots" content="index, follow" />
  <meta name="author" content="CoRe Legacy" />
  <meta name="publisher" content="CoRe Legacy" />
  <meta name="language" content="es-ES" />
  <meta name="theme-color" content="#050d18" />
  <link rel="canonical" href="https://corelegacy.gg/buscador-de-hermandades" />
  <link rel="alternate" hreflang="es-ES" href="https://corelegacy.gg/buscador-de-hermandades" />
  <link rel="alternate" hreflang="es-419" href="https://corelegacy.gg/buscador-de-hermandades" />
  <link rel="alternate" hreflang="x-default" href="https://corelegacy.gg/buscador-de-hermandades" />

  <meta property="og:title" content="Buscador de Hermandades — CoRe Legacy" />
  <meta property="og:description" content="Encuentra hermandades que reclutan: filtra por facción, enfoque, horario y clase. Copia el susurro directo del oficial conectado." />
  <meta property="og:type" content="website" />
  <meta property="og:url" content="https://corelegacy.gg/buscador-de-hermandades" />
  <meta property="og:site_name" content="CoRe Legacy" />
  <meta property="og:locale" content="es_ES" />
  <meta property="og:image" content="https://corelegacy.gg/assets/corelegacy_og-fb_images.png" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="Buscador de Hermandades — CoRe Legacy" />
  <meta name="twitter:description" content="Encuentra hermandades que reclutan: filtra por facción, enfoque, horario y clase." />
  <meta name="twitter:image" content="https://corelegacy.gg/assets/corelegacy_og-fb_images.png" />

  <link rel="preload" as="image" href="/assets/logotipo_corelegacy.webp" fetchpriority="high" />
  <link rel="preload" as="image" href="/public/hero-citadel.webp" fetchpriority="high" />
  <link rel="preconnect" href="https://accounts.corelegacy.gg" />
  <link rel="dns-prefetch" href="https://www.googletagmanager.com" />
  <link rel="preconnect" href="https://www.googletagmanager.com" />
  <link rel="dns-prefetch" href="https://www.google-analytics.com" />
  <link rel="preconnect" href="https://www.google-analytics.com" crossorigin />

  <script defer src="https://www.googletagmanager.com/gtag/js?id=G-29RVG4TWST"></script>
  <script defer>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', 'G-29RVG4TWST');
  </script>

  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "name": "Buscador de Hermandades — CoRe Legacy",
    "description": "Encuentra hermandades que reclutan en CoRe Legacy: filtra por facción, enfoque, horario, rol y clase.",
    "url": "https://corelegacy.gg/buscador-de-hermandades",
    "inLanguage": "es-ES",
    "isPartOf": { "@type": "WebSite", "name": "CoRe Legacy", "url": "https://corelegacy.gg/" }
  }
  </script>
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Inicio", "item": "https://corelegacy.gg/" },
      { "@type": "ListItem", "position": 2, "name": "Buscador de Hermandades", "item": "https://corelegacy.gg/buscador-de-hermandades" }
    ]
  }
  </script>

  <link rel="icon" type="image/png" href="/favicon-96x96.png" sizes="96x96" />
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  <link rel="shortcut icon" href="/favicon.ico" />
  <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
  <meta name="apple-mobile-web-app-title" content="CoRe Legacy" />
  <link rel="manifest" href="/site.webmanifest" />

  <link rel="preload" href="/assets/tailwind.css" as="style" />
  <link rel="stylesheet" href="/assets/tailwind.css" />
  <link rel="stylesheet" href="/assets/core.css" />
  <link rel="stylesheet" href="/assets/css/guild-finder.css" />
  <style>
    .skip-link {
      position: fixed; top: -100px; left: 1rem; z-index: 10000;
      padding: 0.7rem 1.5rem; background: linear-gradient(135deg, #1a9fd4, #0d6ea8);
      color: #fff; font-family: 'Cinzel', Georgia, serif; font-size: 0.85rem;
      letter-spacing: 0.1em; text-transform: uppercase; border-radius: 0 0 10px 10px;
      border: 1px solid #7dd8f8; border-top: none; text-decoration: none;
      transition: top 0.25s ease;
    }
    .skip-link:focus { top: 0; }
    a:focus-visible, button:focus-visible, [tabindex]:focus-visible {
      outline: 2px solid #7dd8f8; outline-offset: 2px; border-radius: 4px;
    }
    .reading-progress {
      position: fixed; top: 0; left: 0; width: 0%; height: 3px; z-index: 9999;
      background: linear-gradient(90deg, #1a9fd4 0%, #7dd8f8 50%, #c8f0ff 100%);
      box-shadow: 0 0 10px #56c8f088; transition: width 0.1s linear; pointer-events: none;
    }
    .gold-divider { width:120px; height:2px; margin:0 auto; background:linear-gradient(90deg,transparent,rgba(255,215,0,.62),transparent); box-shadow:0 0 8px rgba(255,200,80,.25); border-radius:2px; }
    .btn-cta-primary, .btn-cta-secondary { position: relative; overflow: hidden; }
    .btn-cta-primary::after, .btn-cta-secondary::after {
      content: ''; position: absolute; top: 50%; left: 50%;
      width: 0; height: 0; border-radius: 50%;
      background: rgba(255,255,255,0.3);
      transform: translate(-50%, -50%);
      transition: width 0.5s ease, height 0.5s ease;
      pointer-events: none;
    }
    .btn-cta-primary:active::after, .btn-cta-secondary:active::after { width: 300px; height: 300px; }
    .gf-hero { position: relative; overflow: hidden; background-image: url('/public/hero-citadel.webp'); background-size: cover; background-position: center; background-attachment: scroll; }
    .gf-hero-overlay { position: absolute; inset: 0; pointer-events: none; background: linear-gradient(to bottom, rgba(0,10,25,0.5) 0%, rgba(0,5,15,0.3) 40%, rgba(5,13,24,0.98) 100%); }
  </style>
</head>
<body style="background:#050d18;">
  <a href="#guild-finder" class="skip-link">Saltar al contenido</a>

  <!-- ===== Snowfall ===== -->
  <div id="snowContainer"></div>

  <!-- ===== Header ===== -->
  <header class="fixed top-0 left-0 right-0 z-40 transition-all duration-300" id="header"
    style="background: linear-gradient(180deg, rgba(2,14,30,0.92) 0%, rgba(2,14,30,0.6) 80%, transparent 100%); backdrop-filter: blur(6px); border-bottom: 1px solid transparent;">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex items-center justify-between h-20">

        <!-- Logo -->


        <!-- Nav -->
        <nav class="hidden md:flex items-center gap-1" id="navMenu">
          <a class="nav-link" href="/" data-section="inicio">Inicio</a>
          <div class="nav-dropdown"><a class="nav-link nav-dropdown-toggle" href="/noticias" aria-haspopup="true">Noticias <span class="nav-dropdown-arrow" aria-hidden="true">&#9662;</span></a><div class="nav-dropdown-panel"><a class="nav-dropdown-item" href="/underdevelopment">En Desarrollo</a><a class="nav-dropdown-item" href="/historia-wow-core">Historia de WoW CoRe</a></div></div>
          <div class="nav-dropdown"><a class="nav-link nav-dropdown-toggle active" href="/comunidad" aria-haspopup="true">Comunidad <span class="nav-dropdown-arrow" aria-hidden="true">&#9662;</span></a><div class="nav-dropdown-panel"><a class="nav-dropdown-item" href="/arenas">Arenas</a><a class="nav-dropdown-item" href="/challenge-tops">Ranking Desafíos</a><a class="nav-dropdown-item" href="/primeros-del-reino">Primeros del Reino</a><a class="nav-dropdown-item" href="/discord">Discord</a><a class="nav-dropdown-item" href="/calculadora">Calculadora</a><a class="nav-dropdown-item" href="/recluta-a-un-amigo">Recluta a un Amigo</a></div></div>
          <div class="nav-dropdown"><button type="button" class="nav-link nav-dropdown-toggle" aria-haspopup="true" aria-expanded="false">Reino <span class="nav-dropdown-arrow" aria-hidden="true">&#9662;</span></button><div class="nav-dropdown-panel"><a class="nav-dropdown-item" href="/info-changelog">Server y Changelog</a><a class="nav-dropdown-item" href="/paseo-en-el-tiempo">Paseo en el Tiempo TBC</a><a class="nav-dropdown-item" href="/challenge-modes">Modos Desafío</a><a class="nav-dropdown-item" href="/forja-de-escarcha">Forja de Escarcha</a><a class="nav-dropdown-item" href="/migraciones">Migraciones</a><a class="nav-dropdown-item" href="/miticas-plus">Míticas+</a><a class="nav-dropdown-item" href="/botfinder">Bot Finder</a><a class="nav-dropdown-item" href="/buscador-de-hermandades">Buscador de Hermandades</a><a class="nav-dropdown-item" href="/kyra-brilloet%C3%A9reo">Apuestas de Dalaran</a><a class="nav-dropdown-item" href="/transfiguracion">Transfiguración</a><a class="nav-dropdown-item" href="/descargar-wow-wotlk-hd">Cliente HD</a></div></div>
          <div class="nav-dropdown"><a class="nav-link nav-dropdown-toggle" href="/soporte" aria-haspopup="true">Soporte <span class="nav-dropdown-arrow" aria-hidden="true">&#9662;</span></a><div class="nav-dropdown-panel"><a class="nav-dropdown-item" href="/guias">Guías</a></div></div>
          <a class="nav-link" href="https://accounts.corelegacy.gg" target="_blank" rel="noopener noreferrer">Cuenta y Tienda</a>
          <a class="nav-link" href="https://armeria.corelegacy.gg" target="_blank" rel="noopener noreferrer">Armería</a> <span id="ssoSlot" style="display:contents;"></span>
        </nav>

        <!-- CTA + Mobile toggle -->
        <div class="flex items-center gap-3">
          <button id="mobileToggle" class="md:hidden text-ice-200 p-2" type="button" aria-label="Menú" aria-expanded="false" aria-controls="mobileNav">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>
            </svg>
          </button>
        </div>
      </div>

      <!-- Mobile nav -->
      <div id="mobileNav" class="md:hidden hidden pb-4 flex-col gap-1" style="display:none;">
        <a class="nav-link block" href="/">Inicio</a>
        <div class="nav-dropdown-group"><a class="nav-link block" href="/noticias" style="flex:1;">Noticias</a><button type="button" class="nav-link block nav-mobile-dropdown-toggle" aria-expanded="false" aria-label="Abrir submenú de Noticias"><span class="nav-dropdown-arrow" aria-hidden="true">&#9662;</span></button></div><div class="nav-mobile-dropdown-panel"><a class="nav-link block" href="/underdevelopment">En Desarrollo</a><a class="nav-link block" href="/historia-wow-core">Historia de WoW CoRe</a></div>
        <div class="nav-dropdown-group"><a class="nav-link block active" href="/comunidad" style="flex:1;">Comunidad</a><button type="button" class="nav-link block nav-mobile-dropdown-toggle" aria-expanded="false" aria-label="Abrir submenú de Comunidad"><span class="nav-dropdown-arrow" aria-hidden="true">&#9662;</span></button></div><div class="nav-mobile-dropdown-panel"><a class="nav-link block" href="/arenas">Arenas</a><a class="nav-link block" href="/challenge-tops">Ranking Desafíos</a><a class="nav-link block" href="/primeros-del-reino">Primeros del Reino</a><a class="nav-link block" href="/discord">Discord</a><a class="nav-link block" href="/calculadora">Calculadora</a><a class="nav-link block" href="/recluta-a-un-amigo">Recluta a un Amigo</a></div>
        <button type="button" class="nav-link block nav-mobile-dropdown-toggle" aria-expanded="false">Reino <span class="nav-dropdown-arrow" aria-hidden="true">&#9662;</span></button><div class="nav-mobile-dropdown-panel"><a class="nav-link block" href="/info-changelog">Server y Changelog</a><a class="nav-link block" href="/paseo-en-el-tiempo">Paseo en el Tiempo TBC</a><a class="nav-link block" href="/challenge-modes">Modos Desafío</a><a class="nav-link block" href="/forja-de-escarcha">Forja de Escarcha</a><a class="nav-link block" href="/migraciones">Migraciones</a><a class="nav-link block" href="/miticas-plus">Míticas+</a><a class="nav-link block" href="/botfinder">Bot Finder</a><a class="nav-link block" href="/buscador-de-hermandades">Buscador de Hermandades</a><a class="nav-link block" href="/kyra-brilloet%C3%A9reo">Apuestas de Dalaran</a><a class="nav-link block" href="/transfiguracion">Transfiguración</a><a class="nav-link block" href="/descargar-wow-wotlk-hd">Cliente HD</a></div>
        <div class="nav-dropdown-group"><a class="nav-link block" href="/soporte" style="flex:1;">Soporte</a><button type="button" class="nav-link block nav-mobile-dropdown-toggle" aria-expanded="false" aria-label="Abrir submenú de Soporte"><span class="nav-dropdown-arrow" aria-hidden="true">&#9662;</span></button></div><div class="nav-mobile-dropdown-panel"><a class="nav-link block" href="/guias">Guías</a></div>
        <a class="nav-link block" href="https://accounts.corelegacy.gg" target="_blank" rel="noopener noreferrer">Cuenta y Tienda</a>
        <a class="nav-link block" href="https://armeria.corelegacy.gg" target="_blank" rel="noopener noreferrer">Armería</a> <span id="ssoSlot" style="display:contents;"></span>
      </div>
    </div>
  </header>

  <main id="mainContent">

  <!-- ===== Hero ===== -->
  <section class="gf-hero relative flex flex-col items-center justify-center overflow-hidden" style="min-height: 58vh;">
    <div class="gf-hero-overlay"></div>
    <div class="max-w-7xl mx-auto relative z-10 w-full" style="padding: 8rem 1rem 3rem;">
      <div class="text-center reveal">
        <h1 style="font-family:'Cinzel Decorative','Cinzel',Georgia,serif; font-weight:900;
          font-size: clamp(2rem,5.5vw,4.5rem); line-height:1.1;
          background: linear-gradient(180deg,#fff 0%,#d4f0ff 15%,#8dd6f5 30%,#4bbde8 50%,#1a9fd4 70%,#0d6ea8 85%,#063d6b 100%);
          -webkit-background-clip:text; background-clip:text; -webkit-text-fill-color:transparent;
          animation: textGlow 3s ease-in-out infinite; margin-bottom:1rem;">Buscador de Hermandades</h1>
        <div class="gold-divider" style="margin:0 auto 2.5rem;"></div>
        <div style="max-width:780px; margin:0 auto;">
          <h2 style="font-family:'Cinzel Decorative','Cinzel',Georgia,serif; font-size:clamp(1.1rem,2.5vw,1.6rem); font-weight:800; line-height:1.3; margin-bottom:1.5rem;
            background: linear-gradient(180deg,#d4f0ff 0%,#8dd6f5 40%,#4bbde8 80%,#2a8ec8 100%);
            -webkit-background-clip:text; background-clip:text; -webkit-text-fill-color:transparent;
            text-shadow:0 0 24px rgba(77,189,232,0.2); letter-spacing:0.02em;">
            Encuentra tu sitio en el reino
          </h2>
          <p style="font-family:'Cinzel',Georgia,serif; font-size:0.95rem; line-height:1.85; color:#b8d4e8;">
            Filtra hermandades por facción, enfoque, horario de raid y clase buscada. Habla directo con un oficial conectado y dan el paso sin intermediarios.
          </p>
        </div>
      </div>
    </div>
  </section>

<?php // include 'includes/footer.php'; ?>
<?php // El módulo completo vive dentro de esta sección; los datos llegan de api/guilds.php ?>
  <section id="guild-finder" class="gf-wrapper">
    <div class="gf-container">

      <!-- ===== Cabecera del buscador ===== -->
      <div class="gf-header">
        <div class="gf-counters">
          <span class="gf-counter">Hermandades reclutando: <strong id="gf-counter-recruiting">—</strong></span>
          <span class="gf-counter gf-counter-online">Oficiales conectados ahora: <strong id="gf-counter-officers">—</strong></span>
        </div>
        <div class="gf-tabs" role="tablist" aria-label="Secciones del buscador">
          <button type="button" class="gf-tab is-active" role="tab" aria-selected="true">Explorar Hermandades</button>
          <button type="button" class="gf-tab" role="tab" aria-selected="false" data-tooltip-title="Próximamente" data-tooltip-body="Próximamente en Fase 2.">Mis Solicitudes</button>
          <button type="button" class="gf-tab" role="tab" aria-selected="false" data-tooltip-title="Próximamente" data-tooltip-body="Próximamente en Fase 3.">Gestionar Hermandad</button>
        </div>
      </div>

      <!-- ===== Panel de filtros ===== -->
      <div class="gf-filters" aria-label="Filtros del buscador">
        <div class="gf-filters-grid">
          <div class="gf-field gf-field--wide">
            <label class="gf-label" for="gf-search">Buscar hermandad</label>
            <input class="gf-input" type="search" id="gf-search" placeholder="Nombre, enfoque o progreso..." autocomplete="off" />
          </div>
          <div class="gf-field">
            <label class="gf-label" for="gf-faction">Facción</label>
            <select class="gf-select" id="gf-faction">
              <option value="">Todas</option>
              <option value="alliance">Alianza</option>
              <option value="horde">Horda</option>
            </select>
          </div>
          <div class="gf-field">
            <label class="gf-label" for="gf-schedule">Horario</label>
            <select class="gf-select" id="gf-schedule">
              <option value="">Todos</option>
              <option value="manana">Mañana</option>
              <option value="tarde">Tarde</option>
              <option value="noche">Noche</option>
              <option value="finde">Fines de semana</option>
            </select>
          </div>
          <div class="gf-field">
            <label class="gf-label" for="gf-role">Rol buscado</label>
            <select class="gf-select" id="gf-role">
              <option value="">Cualquiera</option>
              <option value="tank">Tanque</option>
              <option value="heal">Sanador</option>
              <option value="dps">DPS</option>
            </select>
          </div>
          <div class="gf-field">
            <label class="gf-label" for="gf-class">Clase específica</label>
            <select class="gf-select" id="gf-class">
              <option value="">Todas las clases</option>
            </select>
          </div>
          <div class="gf-field">
            <label class="gf-label" for="gf-sort">Ordenar por</label>
            <select class="gf-select" id="gf-sort">
              <option value="officers">Oficiales online primero</option>
              <option value="members">Más miembros</option>
              <option value="online">Más conectadas ahora</option>
              <option value="recent">Actualizadas recientemente</option>
            </select>
          </div>
          <div class="gf-field gf-field--wide">
            <span class="gf-label">Enfoque</span>
            <div class="gf-chips" id="gf-focus-chips">
              <button type="button" class="gf-chip" data-focus="pve">PvE Raiding</button>
              <button type="button" class="gf-chip" data-focus="pvp">PvP</button>
              <button type="button" class="gf-chip" data-focus="social">Social</button>
              <button type="button" class="gf-chip" data-focus="leveling">Leveling</button>
              <button type="button" class="gf-chip" data-focus="heroicas">Heroicas / Míticas</button>
            </div>
          </div>
          <div class="gf-field gf-field--wide">
            <label class="gf-toggle">
              <input type="checkbox" id="gf-officers-online" />
              <span>Solo con oficiales conectados</span>
            </label>
          </div>
        </div>
        <div class="gf-filters-footer">
          <span class="gf-results-count" id="gf-results-count"></span>
          <button type="button" class="gf-btn-clear" id="gf-clear">Limpiar filtros</button>
        </div>
      </div>

      <!-- ===== Grid de tarjetas ===== -->
      <div class="gf-grid" id="gf-grid">
        <div class="gf-state">Cargando hermandades...</div>
      </div>
    </div>
  </section>

  <!-- ===== CTA Final ===== -->
<section style="padding:3rem 1.5rem 3.5rem; background:linear-gradient(180deg, #020a14 0%, #050d18 60%, #020a14 100%); border-top:1px solid #1a3a5a33;">
    <div style="max-width:640px; margin:0 auto; text-align:center;">
      <div class="frost-divider" style="width:120px; margin:0 auto 1.5rem;"></div>
      <h2 style="font-family:'Cinzel Decorative',Georgia,serif; font-size:clamp(1.3rem,3vw,1.8rem); font-weight:800; line-height:1.3; margin-bottom:1rem;
        background:linear-gradient(180deg,#fff 0%,#d4f0ff 20%,#8dd6f5 50%,#4bbde8 100%);
        -webkit-background-clip:text; background-clip:text; -webkit-text-fill-color:transparent;
        text-shadow:0 0 24px rgba(77,189,232,0.2); letter-spacing:0.02em;">
        Tu Aventura en Rasganorte Te Espera
      </h2>
      <p style="font-family:'Cinzel',Georgia,serif; font-size:0.92rem; line-height:1.8; color:#b8d4e8; margin-bottom:2rem;">
        Crea tu cuenta gratis y descarga el cliente para empezar a jugar hoy mismo. CoRe Legacy te ofrece un mundo vivo, inteligencia artificial, PvE, PvP y comunidad activa las 24 horas.
      </p>
      <div style="display:flex; flex-wrap:wrap; gap:1rem; justify-content:center;">
        <a href="https://accounts.corelegacy.gg/crear-cuenta" target="_blank" rel="noopener noreferrer"
           class="btn-cta-primary"
           style="display:inline-flex; align-items:center; gap:0.5rem; padding:0.85rem 2rem;
                  font-family:'Cinzel Decorative','Cinzel',Georgia,serif; font-size:0.95rem; font-weight:800; letter-spacing:0.06em;
                  color:#050d18; background:linear-gradient(135deg,#d4f0ff 0%,#8dd6f5 40%,#4bbde8 100%);
                  border:1px solid #8dd6f5; border-radius:10px; text-decoration:none; cursor:pointer;
                  box-shadow:0 0 24px rgba(77,189,232,0.35), 0 4px 16px rgba(0,0,0,0.3); transition:all 0.3s ease;"
           onmouseover="this.style.boxShadow='0 0 36px rgba(77,189,232,0.55), 0 6px 20px rgba(0,0,0,0.4)'; this.style.transform='translateY(-2px)';"
           onmouseout="this.style.boxShadow='0 0 24px rgba(77,189,232,0.35), 0 4px 16px rgba(0,0,0,0.3)'; this.style.transform='translateY(0)';">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/>
            <circle cx="9" cy="7" r="4"/>
            <line x1="19" y1="8" x2="19" y2="14"/>
            <line x1="22" y1="11" x2="16" y2="11"/>
          </svg>
          Crear Cuenta
        </a>
        <a href="https://cdn.corelegacy.gg/CoRe%20Legacy.zip" download
           class="btn-cta-secondary"
           style="display:inline-flex; align-items:center; gap:0.5rem; padding:0.85rem 2rem;
                  font-family:'Cinzel Decorative','Cinzel',Georgia,serif; font-size:0.95rem; font-weight:800; letter-spacing:0.06em;
                  color:#d4f0ff; background:transparent;
                  border:1px solid #4bbde866; border-radius:10px; cursor:pointer;
                  box-shadow:0 0 16px rgba(77,189,232,0.15); transition:all 0.3s ease; text-decoration:none;"
           onmouseover="this.style.borderColor='#4bbde8'; this.style.background='rgba(77,189,232,0.08)'; this.style.boxShadow='0 0 28px rgba(77,189,232,0.3)'; this.style.transform='translateY(-2px)';"
           onmouseout="this.style.borderColor='#4bbde866'; this.style.background='transparent'; this.style.boxShadow='0 0 16px rgba(77,189,232,0.15)'; this.style.transform='translateY(0)';">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
            <polyline points="7 10 12 15 17 10"/>
            <line x1="12" y1="15" x2="12" y2="3"/>
          </svg>
          Descargar WoW 3.3.5
        </a>
      </div>

    </div>
  </section>

  

  </main>

  <footer class="site-footer">
    <div class="site-footer-bg">
      <div class="site-footer-content">
        <p class="site-footer-disclaimer">
          CoRe Legacy es un servidor privado de World of Warcraft: Wrath of the Lich King 3.3.5a.
          Todo el contenido relacionado con WoW es propiedad de Blizzard Entertainment.
        </p>
        <div class="site-footer-links">
          <button class="site-footer-link" data-legal="tos">Términos de Servicio</button>
          <span class="site-footer-sep">·</span>
          <button class="site-footer-link" data-legal="privacy">Política de Privacidad</button>
          <span class="site-footer-sep">·</span>
          <a class="site-footer-link" href="/sobre-nosotros">Sobre nosotros</a>
        </div>
        <div class="site-footer-social">
          <a class="site-footer-social-link" href="https://www.facebook.com/corelegacygg" target="_blank" rel="noopener noreferrer nofollow" aria-label="Facebook de CoRe Legacy">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
            </svg>
          </a>
          <a class="site-footer-social-link" href="https://discord.gg/62pvRzGhGM" target="_blank" rel="noopener noreferrer nofollow" aria-label="Discord de CoRe Legacy">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"/>
            </svg>
          </a>
          <a class="site-footer-social-link" href="https://www.instagram.com/corelegacygg/" target="_blank" rel="noopener noreferrer nofollow" aria-label="Instagram de CoRe Legacy">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.012-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.058-1.69-.072-4.949-.072zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
            </svg>
          </a>
          <a class="site-footer-social-link" href="https://www.youtube.com/@CoReLegacygg" target="_blank" rel="noopener noreferrer nofollow" aria-label="YouTube de CoRe Legacy">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
            </svg>
          </a>
        </div>
        <p class="site-footer-copy">© 2026 CoRe Legacy. Todos los derechos reservados.</p>
      </div>
    </div>
  </footer>

<!-- ===== Legal Modals ===== -->
  <div id="legalTosModal" class="legal-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="legalTosTitle">
    <div class="legal-modal">
      <div class="legal-modal-header">
        <h1 class="legal-modal-title" id="legalTosTitle">Términos de Servicio</h1>
        <button class="legal-modal-close" type="button" aria-label="Cerrar">&times;</button>
      </div>
      <div class="legal-modal-body"></div>
      <div class="legal-modal-footer">
        <span class="legal-modal-note">CoRe Legacy — Términos de Servicio</span>
        <button class="legal-modal-accept" type="button">Entendido</button>
      </div>
    </div>
  </div>
  <div id="legalPrivacyModal" class="legal-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="legalPrivacyTitle">
    <div class="legal-modal">
      <div class="legal-modal-header">
        <h1 class="legal-modal-title" id="legalPrivacyTitle">Política de Privacidad</h1>
        <button class="legal-modal-close" type="button" aria-label="Cerrar">&times;</button>
      </div>
      <div class="legal-modal-body"></div>
      <div class="legal-modal-footer">
        <span class="legal-modal-note">CoRe Legacy — Política de Privacidad</span>
        <button class="legal-modal-accept" type="button">Entendido</button>
      </div>
    </div>
  </div>



  

  <!-- ===== Modal de detalle ===== -->
  <div id="gf-modal-backdrop" class="gf-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="gf-modal-title">
    <div class="gf-modal">
      <div class="gf-modal-header">
        <h3 class="gf-modal-title" id="gf-modal-title">Detalle de la hermandad</h3>
        <button class="gf-modal-close" type="button" aria-label="Cerrar">&times;</button>
      </div>
      <div class="gf-modal-body" id="gf-modal-body"></div>
      <div class="gf-modal-footer">
        <button type="button" class="gf-btn-cta" id="gf-modal-apply">Solicitar ingreso</button>
      </div>
    </div>
  </div>

  <!-- ===== Toast + tooltip ===== -->
  <div id="gf-toast" class="gf-toast" role="status" aria-live="polite"></div>

  <script src="/assets/core.js"></script>
  <script src="/assets/download-track.js?v=110"></script>
  <script src="/assets/cta-track.js?v=1"></script>
  <script src="/assets/download-modal.js?v=111"></script>

  <div class="reading-progress" id="readingProgress" aria-hidden="true"></div>

  <button class="back-to-top" type="button" aria-label="Volver arriba">
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="18 15 12 9 6 15"></polyline></svg>
  </button>

  <script src="/assets/legal.js"></script>
  <script>
  (function () {
    'use strict';
    var bar = document.getElementById('readingProgress');
    if (!bar) return;
    function updateProgress() {
      var st = window.scrollY || document.documentElement.scrollTop;
      var sh = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = (sh > 0 ? (st / sh) * 100 : 0) + '%';
    }
    window.addEventListener('scroll', updateProgress, { passive: true });
    updateProgress();
  }());
  </script>
  <script src="/assets/js/guild-finder.js"></script>
  <script src="/assets/sso.js" defer></script>
</body>
</html>
