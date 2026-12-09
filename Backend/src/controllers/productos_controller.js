// IMPORTAR CONEXIÓN BD
const connection = require('../bd/connections');
// Convierte '' / undefined a 0; el resto a número
const aNumero = (v) => (v === undefined || v === null || v === '' ? 0 : Number(v));

// Datos comunes de crear y editar, ya validados. Devuelve { error } o { datos }.
const leerDatos = (body) => {
  const nombre = String(body.nombre || '').trim();
  const precio = aNumero(body.precio);
  const stock = aNumero(body.stock);

  if (!nombre) return { error: 'El nombre es obligatorio' };
  if (!Number.isFinite(precio) || precio < 0) return { error: 'Precio inválido' };
  if (!Number.isInteger(stock) || stock < 0) return { error: 'Stock inválido' };
  
  const padreId = body.producto_padre_id ? Number(body.producto_padre_id) : null;
  if (padreId !== null && (!Number.isInteger(padreId) || padreId < 1)) {
    return { error: 'Producto principal inválido' };
  }

  return {
    datos: {
      nombre,
      descripcion: body.descripcion || '',
      precio,
      stock,
      categoriaId: body.categoria_id ? Number(body.categoria_id) : null,
      padreId,
    },
  };
};

// PÚBLICO: ya no se envía el precio (se cotiza por WhatsApp)
const getProductos = (req, res) => {
  const sql = `
    SELECT id, nombre, descripcion, stock, imagen, categoria_id, producto_padre_id, estado_activo
    FROM productos
    WHERE estado_activo = true
    ORDER BY id
  `;
  connection.query(sql, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
};

const getProductosPorCategoria = (req, res) => {
  const { categoria_id } = req.params;
  const sql = `
    SELECT id, nombre, descripcion, stock, imagen, categoria_id, producto_padre_id, estado_activo
    FROM productos
    WHERE estado_activo = true
      AND (categoria_id = ?
           OR producto_padre_id IN (SELECT id FROM (SELECT id FROM productos WHERE categoria_id = ?) AS t))
    ORDER BY id
  `;
  connection.query(sql, [categoria_id, categoria_id], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
};

const createProducto = (req, res) => {
  const { error, datos } = leerDatos(req.body);
  if (error) return res.status(400).json({ mensaje: error });

  const imagen = req.file ? `uploads/${req.file.filename}` : '';

  const sql = `
    INSERT INTO productos (nombre, descripcion, precio, stock, imagen, categoria_id, producto_padre_id)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `;

  connection.query(
    sql,
    [datos.nombre, datos.descripcion, datos.precio, datos.stock, imagen, datos.categoriaId,  datos.padreId],
    (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      res.status(201).json({ mensaje: 'Producto creado', id: result.insertId });
    }
  );
};

const updateProducto = (req, res) => {
  const { id } = req.params;
  const { error, datos } = leerDatos(req.body);
  if (error) return res.status(400).json({ mensaje: error });

  const campos = ['nombre = ?', 'descripcion = ?', 'precio = ?', 'stock = ?', 'categoria_id = ?', 'producto_padre_id = ?'];
  const valores = [datos.nombre, datos.descripcion, datos.precio, datos.stock, datos.categoriaId, datos.padreId];

  // Solo se cambia la imagen si el admin subió una nueva
  if (req.file) {
    campos.push('imagen = ?');
    valores.push(`uploads/${req.file.filename}`);
  }

  if (datos.padreId === Number(id)) {
    return res.status(400).json({ mensaje: 'Un producto no puede ser variante de sí mismo' });
  }

  valores.push(id);

  connection.query(`UPDATE productos SET ${campos.join(', ')} WHERE id = ?`, valores, (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    if (result.affectedRows === 0) return res.status(404).json({ mensaje: 'Producto no existe' });
    res.json({ mensaje: 'Producto actualizado' });
  });
};

/**
 * ======================================================
 * DESCONTAR STOCK (CLAVE PARA COMPRA)
 * ======================================================
 *
 * La cantidad se valida antes de tocar la base porque el filtro
 * `stock >= ?` no protege: con una cantidad negativa la condición
 * siempre se cumple y `stock - (-50)` AUMENTABA el inventario.
 */
const descontarStock = (req, res) => {

  const id = Number(req.body.id);
  const cantidad = Number(req.body.cantidad);

  if (!Number.isInteger(id) || id < 1) {
 return res.status(400).json({ mensaje: 'Producto inválido' });
  }

  if (!Number.isInteger(cantidad) || cantidad < 1) {
 return res.status(400).json({ mensaje: 'Cantidad inválida' });
  }

  const sql =`
    UPDATE productos
    SET stock = stock - ?
    WHERE id = ? AND stock >= ? AND estado_activo = true
  `;

  connection.query(sql, [cantidad, id, cantidad], (err, result) => {

    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (result.affectedRows === 0) {
      return res.status(400).json({
 mensaje: 'Stock insuficiente o producto no disponible'
      });
    }

 res.json({ mensaje: 'Stock actualizado' });
  });
};



/**
 * ======================================================
 * SOFT DELETE
 * ======================================================
 */
const deleteProducto = (req, res) => {

  const { id } = req.params;

  const sql =`
    UPDATE productos
    SET estado_activo = false
    WHERE id = ?
  `;

  connection.query(sql, [id], (err, result) => {

    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({
 mensaje: 'Producto no existe'
      });
    }

 res.json({ mensaje: 'Producto desactivado' });
  });
};


/**
 * ======================================================
 * REACTIVAR PRODUCTO
 * ======================================================
 */
const activarProducto = (req, res) => {

  const { id } = req.params;

  const sql =`
    UPDATE productos
    SET estado_activo = true
    WHERE id = ?
  `;

  connection.query(sql, [id], (err, result) => {

    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({
 mensaje: 'Producto no existe'
      });
    }

 res.json({ mensaje: 'Producto reactivado' });
  });
};


/**
 * ======================================================
 * ADMIN → TODOS LOS PRODUCTOS
 * ======================================================
 */
const getTodosProductos = (req, res) => {

  const sql = `SELECT * FROM productos ORDER BY id`;

  connection.query(sql, (err, results) => {

    if (err) {
      return res.status(500).json({ error: err.message });
    }

    res.json(results);
  });
};


/**
 * ======================================================
 * EXPORTAR (AQUÍ ESTABA EL ERROR)
 * ======================================================
 */
module.exports = {
  getProductos,
  createProducto,
  getProductosPorCategoria,
  updateProducto,
  deleteProducto,
  activarProducto,
  getTodosProductos,
 descontarStock // ESTA LÍNEA ERA LA QUE FALTABA
};
