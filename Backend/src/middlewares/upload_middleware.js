const multer = require('multer');
const path = require('path');
const crypto = require('crypto');
const fs = require('fs');

// Backend/uploads
const DIR = path.join(__dirname, '..', '..', 'uploads');
fs.mkdirSync(DIR, { recursive: true });

const EXT = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, DIR),
  // Nombre aleatorio: nunca se usa el nombre que manda el cliente
  filename: (req, file, cb) =>
    cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${EXT[file.mimetype]}`),
});

const upload = multer({
  storage,
  limits: { fileSize: 3 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) => (EXT[file.mimetype] ? cb(null, true) : cb(new Error('FORMATO'))),
}).single('imagen');

const subirImagen = (req, res, next) => {
  upload(req, res, (err) => {
    if (!err) return next();
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ mensaje: 'La imagen supera los 3 MB' });
    }
    if (err.message === 'FORMATO') {
      return res.status(400).json({ mensaje: 'Solo se permiten imágenes JPG, PNG o WebP' });
    }
    console.error('ERROR SUBIDA:', err);
    res.status(400).json({ mensaje: 'No se pudo procesar la imagen' });
  });
};

module.exports = subirImagen;