import { useState, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import { formatPrecio, tienePrecio, CONSULTAR_PRECIO } from "../utils/precio";
import { prepararDescripcion } from "../utils/descripcion";
import { fetchFotosMultiples } from "../services/admin";
import { optimizar } from "../utils/imagen";

export default function ModalProducto({ producto, modo, onAgregar, onCerrar }) {
  const { nombre, descripcion, precio_minorista, precio_mayorista, foto, marca, categoria, id, stock, tipo_seccion } = producto;
  const precio           = modo === "mayorista" ? precio_mayorista : precio_minorista;
  const precioFormateado = formatPrecio(precio, modo);
  const sinPrecio        = !tienePrecio(precio);
  const sinStock         = (stock || 0) <= 0;
  const aPedido          = sinStock && tipo_seccion === "pedido";
  const agotado          = sinStock && !aPedido;

  const [fotos, setFotos]          = useState(foto ? [foto] : []);
  const [fotoActiva, setFotoActiva] = useState(foto || "");
  const [rotas, setRotas]           = useState(new Set()); // URLs que fallaron al cargar

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    fetchFotosMultiples(id).then((urls) => {
      if (cancelled) return;
      const todas = foto ? [foto, ...urls.filter((u) => u !== foto)] : urls;
      if (todas.length > 0) { setFotos(todas); setFotoActiva(todas[0]); }
    }).catch(() => {});
    return () => { cancelled = true; };
  }, [id]);

  const marcarRota = (url) => setRotas((prev) => new Set(prev).add(url));
  const fotosOk    = fotos.filter((u) => !rotas.has(u));
  const activaOk   = fotoActiva && !rotas.has(fotoActiva) ? fotoActiva : fotosOk[0] || "";

  const handleAgregar = () => { onAgregar(producto); onCerrar(); };

  return (
    <>
      <div className="modal-overlay" onClick={onCerrar} />
      <div className="modal-producto">
        <button className="modal-cerrar" onClick={onCerrar}>✕</button>

        {/* Imagen principal + thumbnails superpuestos */}
        <div className="modal-imagen">
          {activaOk
            ? <img src={optimizar(activaOk, 900)} alt={nombre} onError={() => marcarRota(activaOk)} />
            : <div className="sin-imagen">📷 Sin foto</div>
          }
          {fotosOk.length > 1 && (
            <div className="modal-thumbs">
              {fotosOk.map((url, i) => (
                <div
                  key={i}
                  className={`modal-thumb ${url === activaOk ? "activa" : ""}`}
                  onClick={() => setFotoActiva(url)}
                >
                  <img src={optimizar(url, 150)} alt={`foto ${i + 1}`} onError={() => marcarRota(url)} />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="modal-info">
          <span className="tarjeta-marca">{marca}</span>
          <h2 className="modal-nombre">{nombre}</h2>
          <span className="tarjeta-cat">{categoria}</span>
          {descripcion && (
            <div className="modal-desc">
              <ReactMarkdown>{prepararDescripcion(descripcion)}</ReactMarkdown>
            </div>
          )}
          <div className="modal-garantia">
            <p className="modal-garantia-titulo">✅ Todos nuestros productos son originales</p>
            <p className="modal-garantia-sub">Cada reloj viene con:</p>
            <ul className="modal-garantia-lista">
              <li>📦 Caja original</li>
              <li>📄 Documentación que certifica su originalidad</li>
              <li>🪪 Tarjeta del reloj</li>
              <li>🛡️ Garantía de 1 año</li>
            </ul>
          </div>
          {sinPrecio
            ? <p className="modal-precio modal-precio-consultar">{CONSULTAR_PRECIO}</p>
            : precioFormateado && <p className="modal-precio">{precioFormateado}</p>}
          {aPedido && (
            <p className="modal-pedido-aviso">
              🔖 <strong>A pedido:</strong> no lo tenemos en stock ahora, pero lo traemos para vos. La entrega puede demorar unos días.
            </p>
          )}
          {agotado ? (
            <div className="modal-agotado">
              <span className="chip-agotado" style={{ position: "static", fontSize: "0.85rem", padding: "6px 16px" }}>Agotado</span>
              <p className="modal-agotado-txt">Este producto no tiene stock disponible en este momento.</p>
            </div>
          ) : (
            <button className="btn-agregar modal-btn-agregar" onClick={handleAgregar}>
              {sinPrecio ? "+ Consultar precio" : aPedido ? "+ Encargar a pedido" : "+ Agregar al pedido"}
            </button>
          )}
        </div>
      </div>
    </>
  );
}
