// datas no formato dd/mm/aaaa, igual ao app

function formatarData(d) {
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  return `${dd}/${mm}/${d.getFullYear()}`;
}

// data de hoje + n dias
function daqui(dias) {
  const d = new Date();
  d.setDate(d.getDate() + dias);
  return formatarData(d);
}

function hoje() {
  return formatarData(new Date());
}

function dataValida(data) {
  if (!/^\d{2}\/\d{2}\/\d{4}$/.test(data || '')) return false;
  const [dd, mm, aaaa] = data.split('/').map(Number);
  const d = new Date(aaaa, mm - 1, dd);
  return d.getDate() === dd && d.getMonth() + 1 === mm;
}

module.exports = { formatarData, daqui, hoje, dataValida };
