import { useState } from "react";
import { useConfirmacion } from "./DialogoConfirmacion";
import { useTranslation } from "../../context/LanguageContext";

const articuloVacio = {
  slug: "",
  titulo: "",
  resumen: "",
  parrafosTexto: ""
};

// Blogs y textos del sitio (Nosotros y Contacto). Solo ADMIN.
// Este contenido sigue guardándose en el navegador (no forma parte del modelo de la tienda).
function AdminContenido({ seccion, articulos, guardarArticulos, contenido, guardarContenido }) {
  const { t } = useTranslation();
  const [articuloForm, setArticuloForm] = useState(articuloVacio);
  const [subseccionSitio, setSubseccionSitio] = useState("nosotros");
  const [aviso, setAviso] = useState("");
  const { confirmar, dialogo } = useConfirmacion();

  function actualizarCampo(campo, valor) {
    setArticuloForm((actual) => ({ ...actual, [campo]: valor }));
  }

  function editarArticulo(articulo) {
    setArticuloForm({ ...articulo, slugOriginal: articulo.slug, parrafosTexto: articulo.parrafos.join("\n\n") });
    setAviso("");
  }

  function guardarArticulo(event) {
    event.preventDefault();
    const slug = articuloForm.slug.trim().toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/^-+|-+$/g, "");
    const titulo = articuloForm.titulo.trim();
    const resumen = articuloForm.resumen.trim();
    const parrafos = articuloForm.parrafosTexto.split(/\n+/).map((texto) => texto.trim()).filter(Boolean);
    const duplicado = articulos.some((articulo) =>
      articulo.slug === slug && articulo.slug !== articuloForm.slugOriginal
    );
    if (!slug || !titulo || !resumen || parrafos.length === 0 || duplicado) {
      setAviso(duplicado ? "Ya existe un artículo con ese identificador." : "Completa todos los campos del artículo.");
      return;
    }

    const nuevoArticulo = { slug, titulo, resumen, parrafos };
    if (articuloForm.slugOriginal) {
      confirmar(t("¿Estás seguro de guardar los cambios del artículo?"), () => {
        guardarArticulos(articulos.map((articulo) =>
          articulo.slug === articuloForm.slugOriginal ? nuevoArticulo : articulo
        ));
        setAviso("Artículo actualizado.");
        setArticuloForm(articuloVacio);
      });
      return;
    }

    guardarArticulos([...articulos, nuevoArticulo]);
    setAviso("Artículo creado.");
    setArticuloForm(articuloVacio);
  }

  function eliminarArticulo(slug) {
    confirmar(t("¿Estás seguro de eliminar este artículo?"), () => {
      guardarArticulos(articulos.filter((articulo) => articulo.slug !== slug));
      setArticuloForm((actual) => actual.slugOriginal === slug ? articuloVacio : actual);
      setAviso("Artículo eliminado.");
    }, true);
  }

  function actualizarSitio(grupo, campo, valor) {
    guardarContenido({
      ...contenido,
      [grupo]: { ...contenido[grupo], [campo]: valor }
    });
  }

  if (seccion === "blogs") {
    return (
      <div className="admin-contenido">
        <div>
          <h3>{t(articuloForm.slugOriginal ? "Editar artículo" : "Crear artículo")}</h3>
          <form className="formulario-admin" onSubmit={guardarArticulo}>
            <label htmlFor="admin-blog-slug">{t("Identificador URL (sin espacios)")}</label>
            <input id="admin-blog-slug" value={articuloForm.slug} onChange={(e) => actualizarCampo("slug", e.target.value)} required />
            <label htmlFor="admin-blog-titulo">{t("Título")}</label>
            <input id="admin-blog-titulo" value={articuloForm.titulo} onChange={(e) => actualizarCampo("titulo", e.target.value)} required />
            <label htmlFor="admin-blog-resumen">{t("Resumen")}</label>
            <textarea id="admin-blog-resumen" value={articuloForm.resumen} onChange={(e) => actualizarCampo("resumen", e.target.value)} required />
            <label htmlFor="admin-blog-parrafos">{t("Contenido (un párrafo por línea)")}</label>
            <textarea id="admin-blog-parrafos" value={articuloForm.parrafosTexto} onChange={(e) => actualizarCampo("parrafosTexto", e.target.value)} required />
            <div className="acciones-admin">
              <button type="submit">{t(articuloForm.slugOriginal ? "Guardar cambios" : "Crear artículo")}</button>
              {articuloForm.slugOriginal && <button type="button" className="boton-secundario-admin" onClick={() => setArticuloForm(articuloVacio)}>{t("Cancelar")}</button>}
            </div>
          </form>
        </div>
        <div>
          <h3>{t("Artículos ({cantidad})", { cantidad: articulos.length })}</h3>
          {aviso && <p className="mensaje-admin" role="status">{t(aviso)}</p>}
          <ul className="lista-admin">
            {articulos.map((articulo) => (
              <li key={articulo.slug}>
                <span>{t(articulo.titulo)}</span>
                <div className="acciones-admin">
                  <button type="button" onClick={() => editarArticulo(articulo)}>{t("Editar")}</button>
                  <button type="button" className="boton-eliminar-admin" onClick={() => eliminarArticulo(articulo.slug)}>{t("Eliminar")}</button>
                </div>
              </li>
            ))}
          </ul>
        </div>
        {dialogo}
      </div>
    );
  }

  return (
    <div className="admin-sitio">
      <div className="pestanas-admin">
        <button type="button" className={subseccionSitio === "nosotros" ? "pestana-admin activa" : "pestana-admin"} onClick={() => setSubseccionSitio("nosotros")}>{t("Nosotros")}</button>
        <button type="button" className={subseccionSitio === "contacto" ? "pestana-admin activa" : "pestana-admin"} onClick={() => setSubseccionSitio("contacto")}>{t("Contacto")}</button>
      </div>
      {subseccionSitio === "nosotros" ? (
        <div className="formulario-admin formulario-sitio">
          <label htmlFor="admin-nosotros-titulo">{t("Título")}</label>
          <input id="admin-nosotros-titulo" value={contenido.nosotros.titulo} onChange={(e) => actualizarSitio("nosotros", "titulo", e.target.value)} />
          <label htmlFor="admin-nosotros-subtitulo">{t("Subtítulo")}</label>
          <input id="admin-nosotros-subtitulo" value={contenido.nosotros.subtitulo} onChange={(e) => actualizarSitio("nosotros", "subtitulo", e.target.value)} />
          {contenido.nosotros.parrafos.map((parrafo, index) => (
            <div key={index}>
              <label htmlFor={`admin-nosotros-parrafo-${index}`}>{t("Texto {numero}", { numero: index + 1 })}</label>
              <textarea id={`admin-nosotros-parrafo-${index}`} value={parrafo} onChange={(e) => {
                const parrafos = [...contenido.nosotros.parrafos];
                parrafos[index] = e.target.value;
                guardarContenido({ ...contenido, nosotros: { ...contenido.nosotros, parrafos } });
              }} />
            </div>
          ))}
          <p className="nota-login">{t("Los cambios se guardan mientras editas.")}</p>
        </div>
      ) : (
        <div className="formulario-admin formulario-sitio">
          {[
            ["direccion", "Dirección"],
            ["whatsapp", "Enlace de WhatsApp"],
            ["facebook", "Enlace de Facebook"],
            ["instagram", "Enlace de Instagram"],
            ["tiktok", "Enlace de TikTok"],
            ["mapaUrl", "URL para insertar el mapa"]
          ].map(([campo, titulo]) => (
            <div key={campo}>
              <label htmlFor={`admin-contacto-${campo}`}>{t(titulo)}</label>
              <input id={`admin-contacto-${campo}`} value={contenido.contacto[campo]} onChange={(e) => actualizarSitio("contacto", campo, e.target.value)} />
            </div>
          ))}
          <p className="nota-login">{t("Los cambios se guardan mientras editas.")}</p>
        </div>
      )}
    </div>
  );
}

export default AdminContenido;
