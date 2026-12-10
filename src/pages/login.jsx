import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import CampoContraseña from "../components/CampoContraseña";
import { useAuth } from "../context/AuthContext";
import { mensajeError } from "../api/cliente";
import { rutaInicialPorRol } from "../utils/permisos";
import { useTranslation } from "../context/LanguageContext";

// Flujo: el formulario envía correo y contraseña a POST /api/v1/auth/login.
// El backend responde con el JWT, el refresh token y los datos del usuario (con su rol).
// AuthContext guarda la sesión y se redirige según el rol.
function Login() {
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);
  const { iniciarSesion, autenticado, rol } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const ubicacion = useLocation();

  if (autenticado && !enviando) {
    return <Navigate to={rutaInicialPorRol(rol)} replace />;
  }

  async function enviar(event) {
    event.preventDefault();
    setError("");

    if (!correo.trim() || !password) {
      setError("Ingresa tu correo y contraseña.");
      return;
    }

    setEnviando(true);
    try {
      const usuario = await iniciarSesion(correo.trim(), password);
      // Si venía de una página protegida (ej: el carrito) se vuelve ahí
      const destino = ubicacion.state?.desde;
      navigate(destino && usuario.rol !== "VENDEDOR" ? destino : rutaInicialPorRol(usuario.rol), { replace: true });
    } catch (e) {
      setError(mensajeError(e, "Correo o contraseña incorrectos."));
      setEnviando(false);
    }
  }

  return (
    <div className="pagina-login">
      <h2>{t("Iniciar sesión")}</h2>

      <form onSubmit={enviar} noValidate>
        <div className="grupo-formulario">
          <label htmlFor="correo">{t("Correo")}</label>
          <input
            id="correo"
            type="email"
            value={correo}
            onChange={(event) => setCorreo(event.target.value)}
            placeholder={t("tucorreo@duoc.cl")}
            autoComplete="username"
            required
          />
        </div>

        <div className="grupo-formulario">
          <label htmlFor="password">{t("Contraseña")}</label>
          <CampoContraseña
            id="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder={t("Ingresa tu contraseña")}
            autoComplete="current-password"
            required
          />
        </div>

        {error && <p className="mensaje-error" role="alert">{t(error)}</p>}

        <button type="submit" disabled={enviando}>
          {enviando ? t("Ingresando...") : t("Ingresar")}
        </button>
      </form>

      <div className="nota-login nota-login--cta">
        <span>{t("¿No tienes cuenta?")}</span>
        <Link className="btn-glass-cta btn-glass-cta--auth" to="/registro">{t("Crear usuario")}</Link>
      </div>
      <p className="nota-login">
        {t("Cuentas de prueba:")} admin@duoc.cl / Admin1234@ · vendedor@duoc.cl / Vendedor123@ ·
        cliente@gmail.com / Cliente123@
      </p>
    </div>
  );
}

export default Login;
