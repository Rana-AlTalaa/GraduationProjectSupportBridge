const addCell = (row, value, { header = false } = {}) => {
  const cell = document.createElement(header ? 'th' : 'td');
  cell.textContent = value ?? '-';
  cell.style.padding = '12px 14px';
  cell.style.border = '1px solid #d8e3ee';
  cell.style.textAlign = 'right';
  cell.style.fontSize = header ? '15px' : '14px';
  cell.style.fontWeight = header ? '800' : '500';
  cell.style.color = header ? '#ffffff' : '#143a5c';
  cell.style.background = header ? '#0b4f86' : '#ffffff';
  row.appendChild(cell);
};

const buildPrintableTable = ({ title, columns, rows }) => {
  const container = document.createElement('section');
  container.dir = 'rtl';
  container.lang = 'ar';
  Object.assign(container.style, {
    position: 'fixed',
    top: '0',
    left: '-12000px',
    width: '1100px',
    padding: '42px',
    background: '#ffffff',
    color: '#143a5c',
    fontFamily: 'Tahoma, Arial, sans-serif',
    zIndex: '-1',
  });

  const heading = document.createElement('h1');
  heading.textContent = title;
  Object.assign(heading.style, {
    margin: '0 0 10px',
    textAlign: 'right',
    fontSize: '28px',
    fontWeight: '900',
    color: '#0b4f86',
  });

  const meta = document.createElement('p');
  meta.textContent = `عدد السجلات: ${rows.length} — تاريخ التصدير: ${new Intl.DateTimeFormat('ar-PS').format(new Date())}`;
  Object.assign(meta.style, {
    margin: '0 0 24px',
    textAlign: 'right',
    fontSize: '14px',
    color: '#60758a',
  });

  const table = document.createElement('table');
  Object.assign(table.style, {
    width: '100%',
    borderCollapse: 'collapse',
    tableLayout: 'fixed',
    direction: 'rtl',
  });

  const thead = document.createElement('thead');
  const headerRow = document.createElement('tr');
  columns.forEach((column) => addCell(headerRow, column.label, { header: true }));
  thead.appendChild(headerRow);
  table.appendChild(thead);

  const tbody = document.createElement('tbody');
  rows.forEach((item, index) => {
    const row = document.createElement('tr');
    row.style.background = index % 2 === 0 ? '#ffffff' : '#f3f7fc';
    columns.forEach((column) => {
      addCell(row, typeof column.value === 'function' ? column.value(item) : item[column.value]);
      row.lastChild.style.background = index % 2 === 0 ? '#ffffff' : '#f3f7fc';
    });
    tbody.appendChild(row);
  });
  table.appendChild(tbody);

  if (rows.length === 0) {
    const empty = document.createElement('p');
    empty.textContent = 'لا توجد بيانات مطابقة للتصدير.';
    empty.style.textAlign = 'center';
    empty.style.padding = '32px';
    container.append(heading, meta, empty);
  } else {
    container.append(heading, meta, table);
  }

  return container;
};

export const exportArabicTableToPdf = async ({ title, fileName, columns, rows }) => {
  const [{ default: html2canvas }, { default: jsPDF }] = await Promise.all([
    import('html2canvas'),
    import('jspdf'),
  ]);
  const printable = buildPrintableTable({ title, columns, rows });
  document.body.appendChild(printable);

  try {
    if (document.fonts?.ready) await document.fonts.ready;

    const canvas = await html2canvas(printable, {
      scale: 2,
      backgroundColor: '#ffffff',
      useCORS: true,
      logging: false,
    });

    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const margin = 10;
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const imageWidth = pageWidth - (margin * 2);
    const availableHeight = pageHeight - (margin * 2);
    const pxPerMm = canvas.width / imageWidth;
    const sliceHeight = Math.floor(availableHeight * pxPerMm);
    let sourceY = 0;
    let page = 0;

    while (sourceY < canvas.height) {
      const currentSliceHeight = Math.min(sliceHeight, canvas.height - sourceY);
      const pageCanvas = document.createElement('canvas');
      pageCanvas.width = canvas.width;
      pageCanvas.height = currentSliceHeight;
      const context = pageCanvas.getContext('2d');
      context.fillStyle = '#ffffff';
      context.fillRect(0, 0, pageCanvas.width, pageCanvas.height);
      context.drawImage(
        canvas,
        0,
        sourceY,
        canvas.width,
        currentSliceHeight,
        0,
        0,
        canvas.width,
        currentSliceHeight,
      );

      if (page > 0) pdf.addPage();
      const renderedHeight = currentSliceHeight / pxPerMm;
      pdf.addImage(pageCanvas.toDataURL('image/jpeg', 0.96), 'JPEG', margin, margin, imageWidth, renderedHeight);
      sourceY += currentSliceHeight;
      page += 1;
    }

    pdf.save(fileName);
  } finally {
    printable.remove();
  }
};