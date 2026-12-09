const nodemailer = require('nodemailer');

const transporte =
  process.env.MAIL_USER && process.env.MAIL_PASS
    ? nodemailer.createTransport({
        service: 'gmail',
        auth: { user: process.env.MAIL_USER, pass: process.env.MAIL_PASS },
      })
    : null;

// Los datos vienen del cliente: se escapan antes de ponerlos en el HTML
const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// 0999999999 -> 593999999999
const waNumero = (tel) => {
  const d = String(tel || '').replace(/\D/g, '');
  if (d.length < 7) return null;
  return d.startsWith('593') ? d : d.startsWith('0') ? '593' + d.slice(1) : d;
};

const avisarNuevaSolicitud = ({ id, cliente, email, telefono, nota, items }) => {
  if (!transporte) {
    console.warn('Correo no configurado (MAIL_USER / MAIL_PASS): se omite el aviso');
    return;
  }

  const lineas = items.map((i) => `<li><b>${i.cantidad} ×</b> ${esc(i.nombre)}</li>`).join('');
  const num = waNumero(telefono);
  const wa = num
    ? `<p><a href="https://wa.me/${num}?text=${encodeURIComponent(
        `Hola ${cliente}, te escribimos de CH Creaciones Publicitarias por tu solicitud #${id}.`
      )}">Responder por WhatsApp</a></p>`
    : '';

  const html = `
    <h2>Nueva solicitud #${id}</h2>
    <p><b>Cliente:</b> ${esc(cliente)}<br>
       <b>Correo:</b> ${esc(email)}<br>
       <b>Teléfono:</b> ${esc(telefono) || 'No indicó'}</p>
    <ul>${lineas}</ul>
    ${nota ? `<p><b>Detalles:</b> ${esc(nota)}</p>` : ''}
    ${wa}`;

  // No se espera: si el correo falla, la solicitud igual queda guardada
  transporte
    .sendMail({
      from: `"CH Creaciones Publicitarias" <${process.env.MAIL_USER}>`,
      to: process.env.MAIL_TO || process.env.MAIL_USER,
      replyTo: email,
      subject: `Nueva solicitud #${id} de ${String(cliente).replace(/[\r\n]+/g, ' ')}`,
      html,
    })
    .catch((err) => console.error('ERROR CORREO:', err.message));
};

module.exports = { avisarNuevaSolicitud };