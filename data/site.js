/**
 * Configuración centralizada de redes sociales y contacto rápido.
 * Edita los enlaces aquí para actualizarlos automáticamente en footer, menú móvil y botón flotante
 * sin modificar ningún archivo HTML.
 */

const WHATSAPP_NUMBER = "573136223071";
const WHATSAPP_MESSAGE =
  "Hola W Travel Global Group, deseo información sobre sus expediciones y servicios.";

export const SITE_DATA = {
  brandName: "W Travel Global Group",
  social: {
    instagram: "https://instagram.com/wtravelglobalgroup",
    facebook: "https://facebook.com/wtravelglobalgroup",
    tiktok: "https://tiktok.com/@wtravelglobalgroup",
    whatsapp: `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`
  }
};
