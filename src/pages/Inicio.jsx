import videoGamer from "../images/video_gamer.mp4";
import { useAuth } from "../context/AuthContext";
import FormularioContacto from "../components/FormularioContacto";
import { useTranslation } from "../context/LanguageContext";

function Inicio({ contenido }) {
  const { usuario } = useAuth();
  const { t } = useTranslation();

  return (
    <div className="pagina-inicio">
      <section className="bienvenida">
        <h2>{t("Video de Lanzamiento")}</h2>
        <p>
          {usuario
            ? t("Hola {nombre}, conoce nuestra tienda y catálogo de productos.", { nombre: usuario.nombre })
            : t("Inicia sesión para comprar en nuestra tienda y revisar tus pedidos.")}
        </p>
        <div className="contenedor-video">
          <video
            src={videoGamer}
            title={t("Video promocional gamer")}
            autoPlay
            loop
            muted
            playsInline
            disablePictureInPicture
            preload="auto"
          >
            {t("Tu navegador no admite la reproducción de video.")}
          </video>
        </div>
      </section>

      <section id="contacto" className="seccion-contacto">
        <h2>{t("Contacto")}</h2>
        <div className="informacion-contacto">
          <div>
            <h3>{t("Visítanos")}</h3>
            <p>{t("Dirección:")} {t(contenido.contacto.direccion)}</p>
            <div className="cuadro-redes">
              <h3>{t("Redes sociales")}</h3>
              <a
                className="boton-red-social"
                href={contenido.contacto.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
              >
                <img
                  className="logo-red-social"
                  src="https://cdn.simpleicons.org/whatsapp/25D366"
                  alt="WhatsApp"
                />
                WhatsApp
              </a>
              <a
                className="boton-red-social"
                href={contenido.contacto.facebook}
                target="_blank"
                rel="noopener noreferrer"
              >
                <img
                  className="logo-red-social"
                  src="https://cdn.simpleicons.org/facebook/1877F2"
                  alt="Facebook"
                />
                Facebook
              </a>
              <a
                className="boton-red-social"
                href={contenido.contacto.instagram}
                target="_blank"
                rel="noopener noreferrer"
              >
                <img
                  className="logo-red-social"
                  src="https://cdn.simpleicons.org/instagram/E4405F"
                  alt="Instagram"
                />
                Instagram
              </a>
              <a
                className="boton-red-social"
                href={contenido.contacto.tiktok}
                target="_blank"
                rel="noopener noreferrer"
              >
                <img
                  className="logo-red-social"
                  src="https://cdn.simpleicons.org/tiktok/FFFFFF"
                  alt="TikTok"
                />
                TikTok
              </a>
            </div>
          </div>

          <div className="mapa-contacto">
            <iframe
              src={contenido.contacto.mapaUrl}
              title={t("Mapa de nuestra dirección")}
              loading="lazy"
            ></iframe>
          </div>
        </div>

        <FormularioContacto />
      </section>
    </div>
  );
}

export default Inicio;