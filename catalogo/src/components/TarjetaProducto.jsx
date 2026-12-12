import { useState } from "react";
import { formatPrecio, tienePrecio, CONSULTAR_PRECIO } from "../utils/precio";
import { optimizar } from "../utils/imagen";
import { prefetchProducto } from "../services/admin";

export default function TarjetaProducto({ producto, modo, seccion, onAgregar, onVerDetalle }) {
  const { nombre, descripcion, precio_minorista, precio_mayorista, foto, marca, categoria, stock, tipo_seccion } = producto;
  const precio = modo === "mayorista" ? precio_mayorista : precio_minorista;
  const precioFormateado = formatPrecio(precio, modo);
  const sinPrecio = !tienePrecio(precio);
  const sinStock = (stock || 0) <= 0;                       // sin unidades = no lo tengo
  const aPedido  = sinStock && tipo_seccion === "pedido";   // no lo tengo pero se puede encargar
  const agotado  = sinStock && !aPedido;                    // no lo tengo y no se ofrece a pedido
  const [imgRota, setImgRota] = useState(false);

  // Precarga la galería + foto grande al pasar el mouse / tocar, así abre al instante
  const precargar = () => prefetchProducto(producto.id, foto);

  return (
    <div className={`tarjeta${agotado ? " agotado" : ""}`}
      onMouseEnter={precargar} onTouchStart={precargar}>
      <div className="tarjeta-imagen" onClick={onVerDetalle} style={{ cursor: "pointer" }}>
        {foto && !imgRota ? (
          <img src={optimizar(foto, 500)} alt={nombre} loading="lazy" onError={() => setImgRota(true)} />
        ) : (
          <div className="sin-imagen">📷</div>
        )}
        {agotado && <span className="chip-agotado">Agotado</span>}
        {aPedido && <span className="chip-pedido">A pedido</span>}
      </div>
      <div className="tarjeta-info">
        <span className="tarjeta-marca">{marca}</span>
        <h3 className="tarjeta-nombre">{nombre}</h3>
        <span className="tarjeta-cat">{categoria}</span>
        {descripcion && <p className="tarjeta-desc">{descripcion}</p>}
        <div className="tarjeta-footer">
          {sinPrecio ? (
            <p className="tarjeta-precio tarjeta-precio-consultar">{CONSULTAR_PRECIO}</p>
          ) : (
            precioFormateado && <p className="tarjeta-precio">{precioFormateado}</p>
          )}
          {agotado ? (
            <span className="btn-agotado">Sin stock</span>
          ) : (
            <button className="btn-agregar" onClick={() => onAgregar(producto)}>
              {sinPrecio ? "+ Consultar" : aPedido ? "+ Encargar" : "+ Agregar"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
