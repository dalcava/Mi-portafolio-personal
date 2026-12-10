<script>
  import { page } from '$app/stores';
  import { afterNavigate, goto } from '$app/navigation';
  import { onMount } from 'svelte';
  import gsap from 'gsap';
  import Tabs from '../components/Tabs.svelte';
  import { base } from '$app/paths';
  import AnimatedTooltip from './AnimatedTooltip.svelte';
  import { ScrollToPlugin } from 'gsap/ScrollToPlugin';

  let palabraFrente;
  const mobileLinks = [
    { id: 'works', label: 'Works', icon: 'Proyects.svg' },
    { id: 'about', label: 'About', icon: 'About.svg' },
    { id: 'contact', label: 'Contact', icon: 'contact.svg' }
  ];
  let isBright = false; // 👉 para la clase bright

  $: isHome = $page.url.pathname === "/"; // ✅ Cambiado para detectar home "/"

  const palabras = [
    "a UI/UX Designer", "an Experience Architect", "a 3D Artist", "an Animator", 
    "a Motion Designer", "a Digital Illustrator", "a 3D Modeler", "an Impostor", 
    "an Interaction Designer", "a Prototyper", "an Interface Creator", "a Visual Storyteller", 
    "a Graphic Designer", "a Product Designer", "Obsessive Compulsive", "a VFX Artist", 
    "a User", "a Digital Experience Manager", "an Illustrator", 
    "Motion Graphics", "a Concept Developer", "Parametric", 
    "a Responsive Design", "a Cat"
  ];

  function goToSection(section, top) {
    const container = document.querySelector('.background');
    if (isHome && container) {
      container.scrollTo({ top, behavior: 'smooth' });
    } else {
      goto(`${base}/#${section}`);
    }
  }

  function goToAbout(event) {
    const about = document.getElementById('about');
    if (about && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
      event.preventDefault();
      about.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' });
    }
  }

  function aleatorio(min, max) {
    return Math.floor(Math.random() * (max - min + 1) + min);
  }

  function crearPalabra() {
    const index = aleatorio(0, palabras.length - 1);
    gsap.to(palabraFrente, {
      opacity: 0,
      y: -50,
      duration: 0.2,
      onComplete: () => {
        palabraFrente.innerHTML = palabras[index];
        gsap.to(palabraFrente, {
          opacity: 1,
          y: 0,
          duration: 0.3
        });
      }
    });
  }

  let scrollEvents;
  let activeSection = '';
  let selectedSection = null;

  afterNavigate(({ from, to }) => {
    if (from && from.url.pathname === to?.url.pathname) return;

    scrollEvents?.abort();
    activeSection = '';
    selectedSection = null;
    isBright = false;
    if (to?.route.id !== '/') return;

    const background = document.querySelector('.background');
    if (!background) return;

    scrollEvents = new AbortController();
    const options = { passive: true, signal: scrollEvents.signal };
    const sections = mobileLinks.map(({ id }) => document.getElementById(id)).filter(Boolean);
    function updateSection() {
      const readingLine = background.getBoundingClientRect().top + background.clientHeight * .35;
      const atEnd = background.scrollTop > 0 &&
        background.scrollTop + background.clientHeight >= background.scrollHeight - 2;
      const current = atEnd ? 'contact' : sections.filter(section =>
        section.getBoundingClientRect().top <= readingLine
      ).pop()?.id || '';
      if (current === selectedSection) selectedSection = null;
      activeSection = selectedSection ?? current;
    }
    function resumeTracking() {
      selectedSection = null;
      updateSection();
    }
    for (const event of ['wheel', 'touchstart', 'pointerdown', 'keydown']) {
      window.addEventListener(event, resumeTracking, options);
    }
    background.addEventListener('scrollend', resumeTracking, options);
    const observer = new ResizeObserver(updateSection);
    for (const element of [background, ...sections]) observer.observe(element);
    scrollEvents.signal.addEventListener('abort', () => observer.disconnect());
    updateSection();
    background.addEventListener('scroll', () => {
      updateSection();
      const { scrollTop, scrollHeight, clientHeight } = background;
      const reachedBottom = scrollTop + clientHeight >= scrollHeight - 800;
      isBright = (scrollTop > 1400 && scrollTop < 8100) || reachedBottom;
    }, { passive: true, signal: scrollEvents.signal });
  });

  onMount(() => {
    crearPalabra();
    const interval = setInterval(crearPalabra, 2400);

    return () => {
      clearInterval(interval);
      scrollEvents?.abort();
    };
  });
</script>



<header id="header" class="header-section start" class:home-background={isHome} class:bright={$page.route.id === '/under-construction' || (isHome && isBright)}>
  <nav class="mobile-dock" aria-label="Portfolio navigation">
    <a href={base + '/'} aria-label="Home" on:click={(event) => {
      if (isHome && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
        event.preventDefault();
          selectedSection = activeSection = '';
        document.querySelector('.background')?.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }}>
      <img src={base + '/Recursos/header/personal-photo.svg'} alt="" />
    </a>
    {#each mobileLinks as link}
      <a href={base + '/#' + link.id} aria-label={link.label}
        aria-current={activeSection === link.id ? 'location' : undefined}
        on:click={(event) => {
          if (isHome && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
            selectedSection = activeSection = link.id;
          }
        }}>
        <span aria-hidden="true" style:--icon={'url("' + base + '/Recursos/header/' + link.icon + '")'}></span>
      </a>
    {/each}
  </nav>
  <div class="profile-info">
    
    <AnimatedTooltip label="Let's go back!">
      <div
        class="personal-photo"
        on:click={() => {
          if (isHome) {
            document.querySelector('.background')?.scrollTo({ top: 0, behavior: 'smooth' });
          } else {
            goto('/');
          }
        }}
      >
        <img src="{base}/Recursos/header/personal-photo.svg" alt="Personal photo" />
      </div>
    </AnimatedTooltip>

    <h2 class="Header-subtitle">I'm <sp><span bind:this={palabraFrente}></span></h2>
  </div>


  <div class="header-content">
    <div class="icon-buttons">
      <div class="navigation-buttons">

          <!-- Vista normal de desktop -->
          <div
            class="icon-button menu work"
            class:active-work={isHome}
            on:click={() => goToSection('works', 2800)}
          >
            <span>Works</span>
            <img src="{base}/Recursos/header/Proyects.svg" alt="Projects" />
          </div>

          <a class="icon-button menu About" href={`${base}/#about`} on:click={goToAbout}>
            <span>About</span>
            <img src="{base}/Recursos/header/About.svg" alt="About" />
          </a>

          <div class="icon-button menu contact" on:click={() => goToSection('contact', 16800)}>
            <span>Contact</span>
            <img src="{base}/Recursos/header/contact.svg" alt="Contact" />
          </div>

      </div>
    </div>
  </div>
 <!--  <p class="footer-copy">Copyright © 2025 Built By Me</p> -->
</header>




<!-- Estilos -->
<style>
  a.icon-button { color: inherit; text-decoration: none; }

  
.bright {
  color: white;
  filter: brightness(1); /* o lighten, según el efecto que quieras */
  transition: all 0.3s ease-out;
}

.bright img {
  filter: invert(0) brightness(1.1);
}

.bright span, .bright h2 {
  color: var(--blanco);
}
.bright .Header-subtitle span  {
  color: var(--Resalte-claro);
}

.header-section {
  display: flex;
  justify-content: flex-start;
  align-items: center;
  width: 100%;
  height: 72px;
  position: fixed;
  z-index: 10000;
  gap: 25%;
  transition: transform 0.3s ease-out;
  padding: 0px 48px;
  bottom: 0;
  left: 0;
  background: var(--blanco-header) !important;
  backdrop-filter: blur(14px);
  border-top: 1px solid var(--Gris-muy-claro);
}
  .personal-photo {
    min-width: 56px;
    min-height: 56px;
    max-width: 56px;
    max-height: 56px;
    cursor: pointer;
  }

  .personal-photo img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }

  .personal-photo:hover img {
    scale: 1.1;
    transition: all 0.2s ease-out;
  }

  .profile-info {
  display: flex;
  align-items: center;
  gap: 32px;
  width: 1200px;
  }

  .mobile-dock { display: none; }

  .Header-subtitle {
    font-family: "Publica Sans", sans-serif;
    font-size: var(--font-size-XS);
    font-weight: 500;
    color: var(--Gris-muy-oscuro);
    transform: translateY(5px);
  }
  .Header-subtitle span {
  font-family: "Publica Sans", sans-serif;
  font-size: var(--font-size-XS);
  color: var(--Resalte);
}


  .header-content {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: flex-end;
    width: 100%;
    height: 100%;
  }

  .icon-buttons {
    display: flex;
    flex-direction: row-reverse;
    align-items: center;
    justify-content: center;
    height: 56px;
    border-radius: 50%;
    cursor: pointer;
    transition: 0.2s ease-out;
    position: relative;
  }
  .icon-button span {
    font-family: "Publica Sans", sans-serif;
    font-size: var(--font-size-XS) !important;
    font-weight: 600 !important;
  }
  .icon-button {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 56px;
    border-radius: 50%;
    cursor: pointer;
    transition: 0.2s ease-out;
    position: relative;
    top: 16px;
  }
  .icon-button:hover {
    top: 0px;
  }

  .icon-button img {
    width: 16px;
    height: 24px;
    opacity: 0;
    transform: translateX(-55%);
    clip-path: inset(10px 20px 30px 40px);
    transition: all 0.2s ease-out;
  }

  .icon-button:hover img {
    opacity: 1;
    transform: translateX(-10%) scale(1.05);
    clip-path: inset(0);
  }

  .icon-button span {
    font-size: 0.8rem;
    font-weight: 600;
    transition: all 0.2s ease-out;
  }

  .icon-button:hover span {
    opacity: 0;
  }

  .navigation-buttons {
    display: flex;
    justify-content: flex-end;
    align-items: center;
    gap: 80%;
    max-width: 320px;
    width: 100%;
    flex-direction: row;
  }

  .icon-button.work {
    color: var(--Gris-muy-oscuro);
    transition: all 0.5s ease-out;
  }

  .icon-button.work.active-work {
    color: var(--Resalte);
  }


  .contact {
    color: var(--Gris-muy-oscuro);
  }
  .About {
    color: var(--Gris-muy-oscuro);
  }

  .header-section.home-background {
    background: var(--blanco);
  }

/* ---------------------------------------------------------------------------------------------------------- */
  @media (max-width: 799px), (max-width: 900px) and (max-height: 500px) {
    .header-section {
      left: 50%;
      bottom: calc(8px + env(safe-area-inset-bottom, 0px));
      transform: translateX(-50%);
      width: min(calc(100% - 28px), 420px);
      height: 56px;
      padding: 0 4px;
      border: 0;
      border-radius: 16px;
      background: rgb(243 243 248 / 94%) !important;
    }
    .header-section.bright { background: rgb(32 32 42 / 94%) !important; }
    .profile-info, .header-content { display: none; }
    .mobile-dock {
      display: flex;
      align-items: center;
      justify-content: space-between;
      width: 100%;
    }
    .mobile-dock a {
      display: grid;
      place-items: center;
      width: 48px;
      height: 48px;
      color: #15bf87;
      border-radius: 12px;
    }
    .mobile-dock a:focus-visible { outline: 2px solid currentColor; }
    .mobile-dock a:active { background: rgb(18 191 135 / 14%); }
    .mobile-dock a[aria-current="location"] { background: #15bf87; color: white; border-radius: 32%; }
    .mobile-dock a:focus-visible { outline-color: #087952; outline-offset: 2px; }
    .mobile-dock img { width: 42px; height: 42px; filter: none; }
    .mobile-dock span {
      width: 28px;
      height: 28px;
      background: currentColor;
      mask: var(--icon) center / contain no-repeat;
    }
  }
</style>
