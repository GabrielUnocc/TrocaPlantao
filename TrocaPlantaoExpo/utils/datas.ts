// A API trabalha com datas no formato AAAA-MM-DD; aqui convertemos para exibir.

const DIAS_SEMANA = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];

function paraDate(iso: string) {
  const [a, m, d] = iso.slice(0, 10).split('-').map(Number);
  return new Date(a, m - 1, d);
}

export function hojeIso() {
  return paraIso(new Date());
}

export function paraIso(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function somarDias(iso: string, dias: number) {
  const d = paraDate(iso);
  d.setDate(d.getDate() + dias);
  return paraIso(d);
}

export function formatarData(iso: string) {
  const [a, m, d] = iso.slice(0, 10).split('-');
  return `${d}/${m}/${a}`;
}

export function diaDaSemana(iso: string) {
  return DIAS_SEMANA[paraDate(iso).getDay()];
}

export function diasAte(iso: string) {
  return Math.round((paraDate(iso).getTime() - paraDate(hojeIso()).getTime()) / 86400000);
}

export function textoPrazo(iso: string) {
  const dias = diasAte(iso);
  if (dias < 0) return `há ${-dias} dia(s)`;
  if (dias === 0) return 'hoje';
  if (dias === 1) return 'amanhã';
  return `em ${dias} dias`;
}

export function formatarDataHora(isoCompleto: string) {
  const d = new Date(isoCompleto);
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${formatarData(paraIso(d))} às ${hh}:${mm}`;
}
