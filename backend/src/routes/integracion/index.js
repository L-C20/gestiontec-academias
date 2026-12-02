// =====================================================
// INTEGRACION · SISTEMAS PROPIOS DE GESTIONTEC
//
// Lectura de las academias para el panel de GESTIONTEC. No usa
// el login de superadmin: lleva la clave INTEGRACION_CLAVE en el
// encabezado X-Integracion-Clave, que solo conoce el servidor del
// panel. Sin la variable cargada, responde 503 y no entrega nada.
//
// Solo devuelve datos de la academia, nunca de alumnos ni pagos.
// =====================================================

const crypto = require('crypto');
const express = require('express');
const superadminService = require('../../services/superadmin.service');

const router = express.Router();

function verificarClave(req, res, next) {

  const esperada = process.env.INTEGRACION_CLAVE || '';

  if (!esperada) {
    return res.status(503).json({ error: 'La integración no está configurada' });
  }

  const recibida = String(req.headers['x-integracion-clave'] || '');

  const coincide =
    Buffer.byteLength(recibida) === Buffer.byteLength(esperada) &&
    crypto.timingSafeEqual(Buffer.from(recibida), Buffer.from(esperada));

  if (!coincide) {
    return res.status(401).json({ error: 'Clave de integración incorrecta' });
  }

  next();
}

// GET /integracion/academias
router.get('/academias', verificarClave, async (req, res, next) => {
  try {
    const academias = await superadminService.listarAcademias();

    res.json({
      academias: academias.map((a) => ({
        id: String(a.id),
        nombre: a.nombre,
        identificador: a.slug,
        activo: a.activo,
        creado_en: a.created_at,
      })),
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
