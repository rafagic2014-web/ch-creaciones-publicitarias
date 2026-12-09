const connection = require('../bd/connections');

const ESTADOS = ['nueva', 'cotizada', 'cerrada'];
const TELEFONO = /^[0-9+\s-]{7,20}$/;

const { avisarNuevaSolicitud } = require('../lib/correo');

// Agrega a cada cotización su lista de productos
const adjuntarItems = (cotizaciones, res) => {
  if (cotizaciones.length === 0) return res.json([]);

  const ids = cotizaciones.map((c) => c.id);
  const sql = `SELECT cotizacion_id, producto_id, nombre, cantidad
               FROM cotizacion_items WHERE cotizacion_id IN (?) ORDER BY id`;

  connection.query(sql, [ids], (err, items) => {
    if (err) {
      console.error('ERROR ITEMS COTIZACION:', err);
      return res.status(500).json({ mensaje: 'No se pudieron cargar las solicitudes' });
    }
    res.json(cotizaciones.map((c) => ({ ...c, items: items.filter((i) => i.cotizacion_id === c.id) })));
  });
};

// CLIENTE: crear solicitud
const crear = (req, res) => {
  const { items, telefono, nota } = req.body;

  if (!Array.isArray(items) || items.length === 0 || items.length > 50) {
    return res.status(400).json({ mensaje: 'Agrega al menos un producto a tu lista' });
  }

  // Une repetidos y valida cada línea
  const pedido = new Map();
  for (const it of items) {
    const id = Number(it.producto_id);
    const cant = Number(it.cantidad);
    if (!Number.isInteger(id) || id < 1 || !Number.isInteger(cant) || cant < 1 || cant > 9999) {
      return res.status(400).json({ mensaje: 'Producto o cantidad inválidos' });
    }
    pedido.set(id, (pedido.get(id) || 0) + cant);
  }

  const tel = String(telefono || '').trim();
  if (tel && !TELEFONO.test(tel)) {
    return res.status(400).json({ mensaje: 'Teléfono inválido' });
  }
  const texto = String(nota || '').trim().slice(0, 500);

  // El nombre sale de la base de datos, no del cliente
  const ids = [...pedido.keys()];
  connection.query(
    'SELECT id, nombre FROM productos WHERE id IN (?) AND estado_activo = true',
    [ids],
    (err, productos) => {
      if (err) {
        console.error('ERROR PRODUCTOS COTIZACION:', err);
        return res.status(500).json({ mensaje: 'No se pudo guardar la solicitud' });
      }
      if (productos.length !== ids.length) {
        return res.status(400).json({ mensaje: 'Algún producto ya no está disponible. Revisa tu lista.' });
      }

      connection.query(
        'INSERT INTO cotizaciones (usuario_id, telefono, nota) VALUES (?, ?, ?)',
        [req.user.id, tel || null, texto || null],
        (err, r) => {
          if (err) {
            console.error('ERROR CREAR COTIZACION:', err);
            return res.status(500).json({ mensaje: 'No se pudo guardar la solicitud' });
          }

          const filas = productos.map((p) => [r.insertId, p.id, p.nombre, pedido.get(p.id)]);
          connection.query(
            'INSERT INTO cotizacion_items (cotizacion_id, producto_id, nombre, cantidad) VALUES ?',
            [filas],
            (err) => {
              if (err) {
                console.error('ERROR ITEMS COTIZACION:', err);
                connection.query('DELETE FROM cotizaciones WHERE id = ?', [r.insertId], () => {});
                return res.status(500).json({ mensaje: 'No se pudo guardar la solicitud' });
              }
              avisarNuevaSolicitud({
                id: r.insertId,
                cliente: req.user.nombre,
                email: req.user.email,
                telefono: tel,
                nota: texto,
                items: filas.map((f) => ({ nombre: f[2], cantidad: f[3] })),
              });
              res.status(201).json({ mensaje: 'Solicitud guardada', id: r.insertId });
            }
          );
        }
      );
    }
  );
};

// CLIENTE: su historial
const mias = (req, res) => {
  const sql = `SELECT id, telefono, nota, estado, creado_en
               FROM cotizaciones WHERE usuario_id = ? ORDER BY id DESC LIMIT 100`;
  connection.query(sql, [req.user.id], (err, rows) => {
    if (err) {
      console.error('ERROR MIS COTIZACIONES:', err);
      return res.status(500).json({ mensaje: 'No se pudieron cargar tus solicitudes' });
    }
    adjuntarItems(rows, res);
  });
};

// ADMIN: todas
const listarAdmin = (req, res) => {
  const sql = `SELECT c.id, c.telefono, c.nota, c.estado, c.creado_en,
                      u.nombre AS cliente, u.email
               FROM cotizaciones c JOIN usuarios u ON u.id = c.usuario_id
               ORDER BY c.id DESC LIMIT 300`;
  connection.query(sql, (err, rows) => {
    if (err) {
      console.error('ERROR LISTAR COTIZACIONES:', err);
      return res.status(500).json({ mensaje: 'No se pudieron cargar las solicitudes' });
    }
    adjuntarItems(rows, res);
  });
};

// ADMIN: cambiar estado
const cambiarEstado = (req, res) => {
  const { estado } = req.body;
  if (!ESTADOS.includes(estado)) {
    return res.status(400).json({ mensaje: 'Estado inválido' });
  }

  connection.query('UPDATE cotizaciones SET estado = ? WHERE id = ?', [estado, req.params.id], (err, r) => {
    if (err) {
      console.error('ERROR ESTADO COTIZACION:', err);
      return res.status(500).json({ mensaje: 'No se pudo actualizar' });
    }
    if (r.affectedRows === 0) return res.status(404).json({ mensaje: 'Solicitud no existe' });
    res.json({ mensaje: 'Estado actualizado' });
  });
};

const contarNuevas = (req, res) => {
  connection.query("SELECT COUNT(*) AS total FROM cotizaciones WHERE estado = 'nueva'", (err, rows) => {
    if (err) {
      console.error('ERROR CONTAR NUEVAS:', err);
      return res.status(500).json({ mensaje: 'No se pudo contar' });
    }
    res.json({ total: rows[0].total });
  });
};

module.exports = { crear, mias, listarAdmin, cambiarEstado, contarNuevas };