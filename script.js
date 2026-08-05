/* ============================================================
   HARISS – FICHIER JAVASCRIPT PRINCIPAL
   Version 1.0
   ============================================================
   TABLE DES MATIÈRES :
   1.  Gestion du menu hamburger
   2.  Header dynamique (scroll)
   3.  Statistiques animées
   4.  Animations au scroll
   5.  FAQ accordéon
   6.  Navigation active
   7.  Initialisation
   ============================================================ */

   'use strict';

   // ============================================================
   // 1. GESTION DU MENU HAMBURGER
   // ============================================================
   document.addEventListener('DOMContentLoaded', function() {
       // Sélection des éléments du menu
       const hamburger = document.querySelector('.hamburger');
       const mobileMenu = document.querySelector('#mobile-menu');
       const mobileLinks = document.querySelectorAll('.mobile-nav-link');
   
       // Vérification que les éléments existent
       if (!hamburger || !mobileMenu) return;
   
       /**
        * Ouvre ou ferme le menu mobile
        */
       function toggleMenu() {
           const isOpen = mobileMenu.classList.toggle('open');
           hamburger.setAttribute('aria-expanded', isOpen);
           hamburger.setAttribute('aria-label', isOpen ? 'Fermer le menu' : 'Ouvrir le menu');
           document.body.style.overflow = isOpen ? 'hidden' : '';
       }
   
       /**
        * Ferme le menu mobile
        */
       function closeMenu() {
           mobileMenu.classList.remove('open');
           hamburger.setAttribute('aria-expanded', 'false');
           hamburger.setAttribute('aria-label', 'Ouvrir le menu');
           document.body.style.overflow = '';
       }
   
       // Événement : clic sur le hamburger
       hamburger.addEventListener('click', toggleMenu);
   
       // Événement : clic sur les liens du menu mobile
       mobileLinks.forEach(function(link) {
           link.addEventListener('click', function(e) {
               closeMenu();
               // Fermeture automatique après navigation
           });
       });
   
       // Événement : touche Échap pour fermer le menu
       document.addEventListener('keydown', function(e) {
           if (e.key === 'Escape' && mobileMenu.classList.contains('open')) {
               closeMenu();
               hamburger.focus();
           }
       });
   
       // Événement : clic en dehors du menu pour fermer
       document.addEventListener('click', function(e) {
           const isClickInside = hamburger.contains(e.target) || mobileMenu.contains(e.target);
           if (!isClickInside && mobileMenu.classList.contains('open')) {
               closeMenu();
           }
       });
   });
   
   // ============================================================
   // 2. HEADER DYNAMIQUE (EFFET AU SCROLL)
   // ============================================================
   document.addEventListener('DOMContentLoaded', function() {
       const header = document.querySelector('.site-header');
       let lastScrollY = 0;
       let ticking = false;
   
       if (!header) return;
   
       /**
        * Gère l'effet du header au scroll
        */
       function handleScroll() {
           const currentScrollY = window.scrollY;
   
           // Ajout/retrait de la classe 'scrolled'
           if (currentScrollY > 50) {
               header.classList.add('scrolled');
           } else {
               header.classList.remove('scrolled');
           }
   
           // Cache le header si on descend, le réaffiche si on monte
           // (améliore l'expérience utilisateur)
           if (currentScrollY > lastScrollY && currentScrollY > 200) {
               // Défilement vers le bas : cache le header
               header.style.transform = 'translateY(-100%)';
           } else {
               // Défilement vers le haut : affiche le header
               header.style.transform = 'translateY(0)';
           }
   
           lastScrollY = currentScrollY;
           ticking = false;
       }
   
       /**
        * Optimisation du scroll avec requestAnimationFrame
        */
       function onScroll() {
           if (!ticking) {
               window.requestAnimationFrame(function() {
                   handleScroll();
               });
               ticking = true;
           }
       }
   
       // Écouteur d'événement avec debounce pour les performances
       let scrollTimeout;
       window.addEventListener('scroll', function() {
           clearTimeout(scrollTimeout);
           scrollTimeout = setTimeout(onScroll, 10);
       }, { passive: true });
   
       // Exécution initiale
       handleScroll();
   });
   
   // ============================================================
   // 3. STATISTIQUES ANIMÉES (COMPTEURS)
   // ============================================================
   document.addEventListener('DOMContentLoaded', function() {
       const statNumbers = document.querySelectorAll('.stat-number');
       let hasAnimated = false;
   
       if (!statNumbers.length) return;
   
       /**
        * Anime un compteur de 0 jusqu'à la valeur cible
        * @param {HTMLElement} element - L'élément à animer
        * @param {number} target - La valeur cible
        * @param {string} suffix - Suffixe à ajouter (%, €, etc.)
        * @param {number} duration - Durée de l'animation en ms
        */
       function animateCounter(element, target, suffix = '', duration = 2000) {
           const startTime = performance.now();
           const startValue = 0;
   
           /**
            * Met à jour le compteur à chaque frame
            */
           function updateCounter(currentTime) {
               const elapsed = currentTime - startTime;
               const progress = Math.min(elapsed / duration, 1);
   
               // Fonction d'easing pour un effet plus naturel
               const easeOutQuart = 1 - Math.pow(1 - progress, 4);
               const currentValue = Math.round(startValue + (target - startValue) * easeOutQuart);
   
               // Mise à jour de l'affichage
               element.textContent = currentValue + suffix;
   
               // Continuer l'animation si pas terminée
               if (progress < 1) {
                   requestAnimationFrame(updateCounter);
               } else {
                   // Valeur finale exacte
                   element.textContent = target + suffix;
               }
           }
   
           requestAnimationFrame(updateCounter);
       }
   
       /**
        * Démarre l'animation des statistiques
        */
       function startStatisticsAnimation() {
           if (hasAnimated) return;
           hasAnimated = true;
   
           statNumbers.forEach(function(element) {
               // Récupération de la valeur cible depuis l'attribut data-count
               const target = parseInt(element.getAttribute('data-count'), 10) || 0;
               const suffix = element.getAttribute('data-suffix') || '';
   
               // Si l'élément est déjà visible, on démarre l'animation
               if (isElementInViewport(element)) {
                   animateCounter(element, target, suffix);
               } else {
                   // Sinon, on attend qu'il devienne visible
                   const observer = new IntersectionObserver(function(entries) {
                       entries.forEach(function(entry) {
                           if (entry.isIntersecting) {
                               animateCounter(element, target, suffix);
                               observer.unobserve(element);
                           }
                       });
                   }, { threshold: 0.5 });
                   observer.observe(element);
               }
           });
       }
   
       /**
        * Vérifie si un élément est visible dans la fenêtre
        * @param {HTMLElement} element - L'élément à vérifier
        * @returns {boolean} - True si visible
        */
       function isElementInViewport(element) {
           const rect = element.getBoundingClientRect();
           const windowHeight = window.innerHeight || document.documentElement.clientHeight;
           return rect.top <= windowHeight && rect.bottom >= 0;
       }
   
       // Lancement de l'animation au chargement
       // On attend un petit délai pour que l'utilisateur voie l'animation
       setTimeout(startStatisticsAnimation, 500);
   
       // Lancement de l'animation si les statistiques deviennent visibles
       // (cas où la page est chargée avec les stats hors de l'écran)
       const statsContainer = document.querySelector('.hero-stats');
       if (statsContainer) {
           const observer = new IntersectionObserver(function(entries) {
               entries.forEach(function(entry) {
                   if (entry.isIntersecting && !hasAnimated) {
                       startStatisticsAnimation();
                   }
               });
           }, { threshold: 0.3 });
           observer.observe(statsContainer);
       }
   });
   
   // ============================================================
   // 4. ANIMATIONS AU SCROLL (FADE-IN)
   // ============================================================
   document.addEventListener('DOMContentLoaded', function() {
       // Sélection de tous les éléments à animer
       const animatedElements = document.querySelectorAll('.glass-card, .why-item, .formation-card, .exercice-card, .temoignage-card, .about-card, .faq-item');
       let hasAnimatedElements = new Set();
   
       if (!animatedElements.length) return;
   
       /**
        * Ajoute la classe d'animation aux éléments visibles
        */
       function animateElementsOnScroll() {
           animatedElements.forEach(function(element, index) {
               // Éviter de re-animer les éléments déjà visibles
               if (hasAnimatedElements.has(element)) return;
   
               // Vérifier si l'élément est visible
               if (isElementInViewport(element)) {
                   // Ajouter un délai progressif pour un effet cascade
                   const delay = Math.min(index * 50, 300);
                   element.style.opacity = '0';
                   element.style.transform = 'translateY(30px)';
   
                   setTimeout(function() {
                       element.style.transition = 'all 0.6s cubic-bezier(0.68, -0.55, 0.265, 1.55)';
                       element.style.opacity = '1';
                       element.style.transform = 'translateY(0)';
                       element.classList.add('fade-in-up');
                   }, delay);
   
                   hasAnimatedElements.add(element);
               }
           });
       }
   
       /**
        * Vérifie si un élément est visible dans la fenêtre
        * @param {HTMLElement} element - L'élément à vérifier
        * @param {number} offset - Marge de déclenchement
        * @returns {boolean} - True si visible
        */
       function isElementInViewport(element, offset = 100) {
           const rect = element.getBoundingClientRect();
           const windowHeight = window.innerHeight || document.documentElement.clientHeight;
           return rect.top <= windowHeight - offset && rect.bottom >= 0;
       }
   
       // Optimisation avec debounce
       let animationTimeout;
       function onScrollAnimate() {
           clearTimeout(animationTimeout);
           animationTimeout = setTimeout(animateElementsOnScroll, 50);
       }
   
       // Écouteur d'événement optimisé
       window.addEventListener('scroll', onScrollAnimate, { passive: true });
   
       // Animation initiale après un court délai
       setTimeout(animateElementsOnScroll, 300);
   
       // Réinitialiser les animations si la page change de taille
       let resizeTimeout;
       window.addEventListener('resize', function() {
           clearTimeout(resizeTimeout);
           resizeTimeout = setTimeout(function() {
               // Réinitialiser pour permettre de nouvelles animations
               hasAnimatedElements.clear();
               animatedElements.forEach(function(element) {
                   // Remettre les styles initiaux
                   if (!element.classList.contains('fade-in-up')) {
                       element.style.opacity = '0';
                       element.style.transform = 'translateY(30px)';
                   }
               });
               animateElementsOnScroll();
           }, 300);
       }, { passive: true });
   });
   
   // ============================================================
   // 5. FAQ ACCORDÉON
   // ============================================================
   document.addEventListener('DOMContentLoaded', function() {
       const faqItems = document.querySelectorAll('.faq-item');
   
       if (!faqItems.length) return;
   
       /**
        * Gère l'ouverture/fermeture des questions FAQ
        */
       faqItems.forEach(function(item) {
           const question = item.querySelector('.faq-question');
   
           if (!question) return;
   
           question.addEventListener('click', function(e) {
               e.preventDefault();
   
               // Si l'élément est déjà ouvert, on le ferme
               if (item.hasAttribute('open')) {
                   item.removeAttribute('open');
                   return;
               }
   
               // Fermer tous les autres éléments
               faqItems.forEach(function(otherItem) {
                   if (otherItem !== item && otherItem.hasAttribute('open')) {
                       otherItem.removeAttribute('open');
                   }
               });
   
               // Ouvrir l'élément actuel
               item.setAttribute('open', '');
           });
   
           // Accessibilité : permettre l'ouverture avec Entrée ou Espace
           question.addEventListener('keydown', function(e) {
               if (e.key === 'Enter' || e.key === ' ') {
                   e.preventDefault();
                   question.click();
               }
           });
   
           // Définir le rôle ARIA approprié
           question.setAttribute('role', 'button');
           question.setAttribute('tabindex', '0');
   
           // Contrôler l'état ARIA
           const answer = item.querySelector('.faq-answer');
           if (answer) {
               const isOpen = item.hasAttribute('open');
               question.setAttribute('aria-expanded', isOpen);
               answer.setAttribute('aria-hidden', !isOpen);
   
               // Observer les changements d'état
               const observer = new MutationObserver(function() {
                   const isNowOpen = item.hasAttribute('open');
                   question.setAttribute('aria-expanded', isNowOpen);
                   answer.setAttribute('aria-hidden', !isNowOpen);
               });
               observer.observe(item, { attributes: true, attributeFilter: ['open'] });
           }
       });
   
       // Garder un seul élément ouvert par défaut (le premier)
       const firstFaq = document.querySelector('.faq-item');
       if (firstFaq) {
           // Si aucun n'est ouvert, ouvrir le premier
           let hasOpen = false;
           faqItems.forEach(function(item) {
               if (item.hasAttribute('open')) hasOpen = true;
           });
           if (!hasOpen) {
               firstFaq.setAttribute('open', '');
           }
       }
   });
   
   // ============================================================
   // 6. NAVIGATION ACTIVE (Lien actif au scroll)
   // ============================================================
   document.addEventListener('DOMContentLoaded', function() {
       const sections = document.querySelectorAll('section[id]');
       const navLinks = document.querySelectorAll('.nav-link');
   
       if (!sections.length || !navLinks.length) return;
   
       /**
        * Met à jour le lien actif en fonction du scroll
        */
       function updateActiveLink() {
           let currentSection = '';
           const scrollPosition = window.scrollY + 150; // Offset pour anticiper
   
           sections.forEach(function(section) {
               const sectionTop = section.offsetTop;
               const sectionHeight = section.offsetHeight;
   
               if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                   currentSection = section.getAttribute('id');
               }
           });
   
           navLinks.forEach(function(link) {
               const href = link.getAttribute('href');
               if (href === '#' + currentSection) {
                   link.classList.add('active');
                   link.setAttribute('aria-current', 'page');
               } else {
                   link.classList.remove('active');
                   link.removeAttribute('aria-current');
               }
           });
       }
   
       // Optimisation avec debounce
       let activeTimeout;
       function onScrollActive() {
           clearTimeout(activeTimeout);
           activeTimeout = setTimeout(updateActiveLink, 50);
       }
   
       window.addEventListener('scroll', onScrollActive, { passive: true });
       window.addEventListener('resize', onScrollActive, { passive: true });
   
       // Exécution initiale
       setTimeout(updateActiveLink, 100);
   });
   
   // ============================================================
   // 7. DÉTECTION DU DARK MODE (pour le CSS)
   // ============================================================
   document.addEventListener('DOMContentLoaded', function() {
       /**
        * Détecte le mode sombre du système
        * @returns {boolean} - True si le mode sombre est activé
        */
       function isDarkModePreferred() {
           return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
       }
   
       // Ajouter une classe à l'html pour le dark mode (si nécessaire)
       const htmlElement = document.documentElement;
       if (isDarkModePreferred()) {
           htmlElement.classList.add('dark-mode');
       }
   
       // Écouter les changements de thème
       if (window.matchMedia) {
           const darkModeMedia = window.matchMedia('(prefers-color-scheme: dark)');
           darkModeMedia.addEventListener('change', function(e) {
               if (e.matches) {
                   htmlElement.classList.add('dark-mode');
               } else {
                   htmlElement.classList.remove('dark-mode');
               }
           });
       }
   });
   
   // ============================================================
   // 8. GESTION DES PERFORMANCES
   // ============================================================
   document.addEventListener('DOMContentLoaded', function() {
       /**
        * Nettoie les ressources inutilisées si la page est inactive
        */
       let idleTimeout;
   
       function onIdle() {
           // Réduire les animations si l'utilisateur n'interagit pas
           document.querySelectorAll('.floating, .floating-delay, .floating-delay-2').forEach(function(el) {
               el.style.animationPlayState = 'paused';
           });
   
           clearTimeout(idleTimeout);
           idleTimeout = setTimeout(function() {
               // Reprendre les animations après un certain temps d'inactivité
               document.querySelectorAll('.floating, .floating-delay, .floating-delay-2').forEach(function(el) {
                   el.style.animationPlayState = 'running';
               });
           }, 10000);
       }
   
       // Détecter l'inactivité
       let isIdle = false;
       let idleTimer;
   
       function resetIdleTimer() {
           if (isIdle) {
               isIdle = false;
               document.querySelectorAll('.floating, .floating-delay, .floating-delay-2').forEach(function(el) {
                   el.style.animationPlayState = 'running';
               });
           }
           clearTimeout(idleTimer);
           idleTimer = setTimeout(function() {
               isIdle = true;
               onIdle();
           }, 30000);
       }
   
       // Événements utilisateur pour réinitialiser le timer
       ['mousemove', 'click', 'scroll', 'touchstart'].forEach(function(event) {
           document.addEventListener(event, resetIdleTimer, { passive: true });
       });
   
       // Initialisation du timer
       resetIdleTimer();
   
       // ============================================================
       // 9. NAVIGATION SMOOTH SCROLL (pour les liens internes)
       // ============================================================
       const smoothLinks = document.querySelectorAll('a[href^="#"]');
   
       smoothLinks.forEach(function(link) {
           link.addEventListener('click', function(e) {
               const targetId = this.getAttribute('href');
               if (targetId === '#') return;
   
               const targetElement = document.querySelector(targetId);
               if (targetElement) {
                   e.preventDefault();
   
                   const headerHeight = document.querySelector('.site-header')?.offsetHeight || 0;
                   const targetPosition = targetElement.offsetTop - headerHeight;
   
                   window.scrollTo({
                       top: targetPosition,
                       behavior: 'smooth'
                   });
               }
           });
       });
   
       // ============================================================
       // 10. GESTION DE LA CONSOLE (message de bienvenue)
       // ============================================================
       console.log('%c🚀 HARISS Academy', 'font-size: 24px; font-weight: bold; color: #2563EB;');
       console.log('%cL\'informatique à la portée de tous.', 'font-size: 14px; color: #64748B;');
       console.log('%c📚 Apprenez Word, Excel et PowerPoint gratuitement.', 'font-size: 14px; color: #64748B;');
       console.log('%c👨‍💻 Développé avec ❤️ pour l\'apprentissage de tous.', 'font-size: 14px; color: #64748B;');
   
       // ============================================================
       // 11. GESTION DES ERREURS (sécurité)
       // ============================================================
       window.addEventListener('error', function(e) {
           // Journaliser les erreurs silencieusement (en production)
           // console.warn('Erreur détectée:', e.message);
           return true;
       });
   
       // Désactiver le clic droit sur les images (optionnel)
       // document.querySelectorAll('img').forEach(function(img) {
       //     img.addEventListener('contextmenu', function(e) {
       //         e.preventDefault();
       //     });
       // });
   
       console.log('✅ HARISS – Site entièrement chargé et prêt !');
   });
   
   // ============================================================
   // 12. EXPOSITION DE L'API (pour les tests)
   // ============================================================
   window.HARISS = {
       version: '1.0',
       isDarkMode: function() {
           return document.documentElement.classList.contains('dark-mode');
       },
       toggleMenu: function() {
           const hamburger = document.querySelector('.hamburger');
           if (hamburger) hamburger.click();
       },
       // Utilitaires pour les développeurs
       utils: {
           isInViewport: function(element) {
               const rect = element.getBoundingClientRect();
               return rect.top <= window.innerHeight && rect.bottom >= 0;
           },
           animate: function(element, target, duration = 1000) {
               // Animation simple d'une valeur
               const start = 0;
               const startTime = performance.now();
   
               function update(currentTime) {
                   const elapsed = currentTime - startTime;
                   const progress = Math.min(elapsed / duration, 1);
                   const value = start + (target - start) * progress;
                   element.textContent = Math.round(value);
                   if (progress < 1) {
                       requestAnimationFrame(update);
                   }
               }
               requestAnimationFrame(update);
           }
       }
   };
   
   // ============================================================
   // 13. COMPATIBILITÉ NAVIGATEUR (polyfills légers)
   // ============================================================
   
   // Support de closest pour les vieux navigateurs
   if (!Element.prototype.closest) {
       Element.prototype.closest = function(selector) {
           let element = this;
           while (element && element.nodeType === 1) {
               if (element.matches(selector)) {
                   return element;
               }
               element = element.parentNode;
           }
           return null;
       };
   }
   
   // Support de matches pour les vieux navigateurs
   if (!Element.prototype.matches) {
       Element.prototype.matches = Element.prototype.msMatchesSelector || Element.prototype.webkitMatchesSelector;
   }
   
   // Support de requestAnimationFrame
   if (!window.requestAnimationFrame) {
       window.requestAnimationFrame = function(callback) {
           return window.setTimeout(function() {
               callback(Date.now());
           }, 1000 / 60);
       };
   }
   
   // Support de performance.now
   if (!window.performance || !window.performance.now) {
       window.performance = {
           now: function() {
               return Date.now();
           }
       };
   }
   
   console.log('🔧 HARISS – Polyfills chargés avec succès');