const fs = require('fs');
const path = require('path');

const LOGO_PATH = path.join(__dirname, '../assets/school-logo.png');

/**
 * Draws the official school logo at the top of a PDFKit document.
 * In landscape mode, places the logo at the top-left alongside the centered title;
 * in portrait mode, centers the logo above the title and advances doc.y.
 */
function drawSchoolLogo(doc, { align = 'center' } = {}) {
  if (!fs.existsSync(LOGO_PATH)) return;

  const boxWidth = 90;
  const boxHeight = 52;

  if (align === 'left') {
    doc.image(LOGO_PATH, 35, 24, { fit: [boxWidth, boxHeight] });
    return;
  }

  const x = (doc.page.width - boxWidth) / 2;
  const y = 36;
  doc.image(LOGO_PATH, x, y, { fit: [boxWidth, boxHeight], align: 'center' });
  doc.y = y + boxHeight + 10;
}

module.exports = { drawSchoolLogo, LOGO_PATH };
