"""Convierte clases del dominio a JSON para el frontend."""


def producto(p) -> dict:
    valor, etiqueta = p.precio_por_unidad()
    return {"id": p.id, "nombre": p.nombre, "marca": p.marca,
            "categoria": p.categoria, "precio": p.precio,
            "tamano": p.tamano, "unidad": p.unidad.value,
            "stock": p.stock, "valoracion": p.valoracion,
            "etiquetas": p.etiquetas, "emoji": p.emoji,
            "precio_por_unidad": {"valor": round(valor),
                                  "etiqueta": etiqueta}}


def totales(t) -> dict:
    return {"subtotal": t.subtotal, "domicilio": t.domicilio,
            "descuento": t.descuento, "total": t.total}


def cotizacion(c) -> dict:
    return {"id": c.id, "fecha": c.fecha.isoformat(),
            "vence": c.vence.isoformat(), "totales": totales(c.totales)}


def pedido(p) -> dict:
    plazo = p.plazo_reenvio.isoformat() if p.plazo_reenvio else None
    return {"id": p.id, "fecha": p.fecha.isoformat(), "items": p.items,
            "entrega": p.entrega.value, "direccion": p.direccion,
            "pago": p.pago.value, "comprobante": p.comprobante,
            "totales": totales(p.totales), "estado": p.estado.value,
            "plazo_reenvio": plazo, "cliente": p.cliente}


def pqrs(q) -> dict:
    return {"id": q.id, "fecha": q.fecha.isoformat(), "tipo": q.tipo.value,
            "correo": q.correo, "mensaje": q.mensaje,
            "fecha_limite": q.fecha_limite.isoformat(),
            "respuesta": q.respuesta}


def usuario(u) -> dict:
    return {"nombres": u.nombres, "apellidos": u.apellidos,
            "correo": u.correo, "rol": u.rol}
