
import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { GlobalVideoTestimonials } from './GlobalVideoTestimonials';
import { EnglishVideoTestimonials } from './EnglishVideoTestimonials';

export function GlobalTestimonials() {
  const location = useLocation();
  const { i18n } = useTranslation();
  
  // Pages where testimonials should NOT appear - EXPANDED RESTRICTIONS
  const restrictedPaths = [
    '/',
    // All registration pages
    '/register', '/signup', '/signing',
    '/hotel-register', '/hotel-signup',
    '/promoter-register', '/promoter-signup', 
    '/association-register', '/association-signup',
    '/user-register', '/user-signup',
    // All login pages
    '/login', '/sign-in', '/signin', '/signing',
    '/admin-login', '/entrada-admin', '/admin-restore',
    '/hotel-login', '/promoter-login', '/association-login',
    // Auth related routes
    '/auth', '/authentication',
    // Videos page (dedicated video page must not show testimonials)
    '/videos',
    // Other existing restricted paths
    '/sobre-nosotros', '/about-us', '/sobre-nos', '/despre-noi',
    '/nuestro-equipo', '/our-team', '/nossa-equipe', '/echipa-noastra',
    '/search', '/buscar', '/pesquisar', '/cautare',
    '/prensa', '/press', '/imprensa', '/presa',
    '/politica-de-privacidad', '/privacy-policy', '/politica-de-privacidade', '/politica-de-confidentialitate',
    '/terminos-y-condiciones', '/terms-and-conditions', '/termos-e-condicoes', '/termeni-si-conditii',
    '/nuestros-valores', '/our-values', '/nossos-valores', '/valorile-noastre',
    '/nuestros-servicios', '/our-services', '/nossos-servicos', '/serviciile-noastre',
    '/propiedad-intelectual', '/intellectual-property', '/propriedade-intelectual', '/proprietate-intelectuala',
    '/servicio-al-cliente', '/customer-service', '/atendimento-ao-cliente', '/serviciu-clienti',
    '/contacto', '/contact', '/contato', '/contact'
  ];
  
  // Check if current path is restricted or is ANY type of dashboard/panel/admin
  const isDashboard = location.pathname.includes('/dashboard') || 
                      location.pathname.includes('/panel') || 
                      location.pathname.includes('/agentes') ||
                      location.pathname.includes('/admin') ||
                      location.pathname.includes('/hotel') ||
                      location.pathname.includes('/association') ||
                      location.pathname.includes('/promoter') ||
                      location.pathname.includes('/user') ||
                      location.pathname.includes('/profile');
  
  // Check if any testimonial videos have been manually closed this session
  const anyTestimonialsClosed = sessionStorage.getItem('dismissed_video_spanish_testimonials') === 'true' ||
                                sessionStorage.getItem('dismissed_video_english_testimonials') === 'true';
  
  // ONLY allow on /hotels public page and NOT if any testimonials were closed
  const shouldShow = location.pathname === '/hotels' && !isDashboard && !anyTestimonialsClosed;
  
  // Always render both components but conditionally show them
  // This ensures consistent hook calls
  return (
    <>
      {shouldShow && i18n.language === 'es' && <GlobalVideoTestimonials />}
      {shouldShow && i18n.language !== 'es' && <EnglishVideoTestimonials />}
    </>
  );
}
