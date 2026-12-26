// O que o servidor aceita de um aparelho. Tudo o que chega é conferido aqui antes de ir para outra pessoa ou para o banco.
export const LIMITE = {cidade: 200, perto: 40, ligacoes: 600, porRede: 30, amigos: 100, jogo: 400_000};
export const MOTIVOS = ['nome', 'fala', 'incomoda', 'outro'];
export const EVENTOS = ['abriu', 'cidade', 'online', 'visita', 'carta', 'casamento', 'doacao'];
export const CONVITES = 6, FRASES = 24, CARTAS = 12, CARAS = ['heart', 'note', 'sun', 'star', 'anger', 'cloud'];

const inteiro = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
const curto = (v, n = 12) => typeof v === 'string' && v.length > 0 && v.length <= n && /^[A-Za-z0-9_-]+$/.test(v);
const nomeia = v => typeof v === 'string' && v.length > 0 && v.length <= 24 && /^[\p{L}\p{N} _.'-]+$/u.test(v);

const plano = s => s.normalize('NFKD').replace(/[\u0300-\u036f\u200b-\u200f\u2060\ufeff]/g, '').toLowerCase().replace(/ß/g, 'ss').replace(/ł/g, 'l');
// Trocas comuns de letra por número ou sinal, para o filtro não ser driblado com "0" no lugar de "o".
const solto = s => plano(s).replace(/[@4]/g, 'a').replace(/3/g, 'e').replace(/[1!|]/g, 'i').replace(/0/g, 'o').replace(/[5$]/g, 's').replace(/7/g, 't');
// Letra repetida conta uma vez ("fuuuck"), sem estragar palavra com letra dobrada de verdade: vale comparar os dois jeitos.
const unica = s => s.replace(/([a-z])\1+/g, '$1');
const FEIO = /\b(porra\w*|caralh\w*|merda\w*|fod(a|e|i|er|ase|ido|ida)(-?se)?|foda\w*|buceta\w*|cu|cuzao|put[ao]s?|putaria|viad(o|os|inho|agem)|bicha|vadias?|arrombad\w*|piroca|pau no|xota|xoxota|fdp|vsf|vtnc|pqp|nazis?|nazista\w*|hitler|estupr\w*|suicid\w*|se mata|kys|kill yourself|(mother)?fuc?k\w*|f\*+c?k\w*|shit\w*|bitch\w*|cunts?|dick(head|s)?|cocks?|pussy|asshole\w*|nigg\w*|fag(s|got|gots)?|whores?|sluts?|rap(e|ed|ist)|porn\w*|sexo?|sexy|nudes?|penis|vagina|anus|mierda\w*|jod(er|ete|ido)|gilipollas|pendej\w*|cabron\w*|polla|maricon\w*|putain|putes?|merdes?|salope|encul\w*|connards?|connasse|scheiss\w*|fotze|hure|huren\w*|arschloch|wichs\w*|cazzo|stronz\w*|puttan\w*|frocio|vaffanculo|minchia|kut(wijf)?|hoer|hoeren|kanker\w*|flikker|kurw\w*|chuj\w*|pizd\w*|jeba\w*|pierdol\w*|cipa)\b/;
const FEIO5 = /^(porra|merda|merde|foda|bucet|puta|puto|putas|putes?|viado|vadia|bicha|piroc|xota|nazis?|fuck|shit|bitch|cunts?|pussy|nigg|niger|whore|sluts?|porno?|cuzao|hitl|polla|joder|hure|cazzo|hoer|chuj|pizd|kurw|penis|anus)$|^(fuck|nigg|kurw|chuj|pizd|porn|shit|hitl)|^(cu|fuk|fck|fdp|pqp|ass|dick|dicks|cock|cocks|fag|fags|rape|sex|sexo|sexy|nude|nudes|troia|kut|lul|cipa|kys)$/;
const CONTATO = /https?:|www\.|\b[\w-]{2,}(\.|\s*\(?(dot|ponto|punto|punkt)\)?\s*)(com|net|org|br|gg|io|me|tv|app|link)\b|[@#]\w|\S+@\S+|\b(whats(app)?|wpp|zap(zap)?|insta(gram)?|telegram|facebook|discord|snap(chat)?|tik ?tok)\b/;

/** Nome novo: de 3 a 10 letras e números, sem palavra feia nem nome que pareça ser da equipe. Devolve o motivo do não, ou null. */
export const nomeNao = n => typeof n !== 'string' || !/^[A-Z0-9]{3,10}$/.test(n) ? 'forma' : n === 'PALU' || nomeEquipe(n) || CONTATO_NOME(n) || !nomeLimpo(n) ? 'feia' : null;
// Nome não tem espaço, então a palavra feia pode vir colada em outra: estes pedaços não valem em lugar nenhum dele.
const PEDACO = /porra|caralh|bucet|piroc|xoxot|punhet|boquet|estupr|arromb|merda|merde|mierd|cuzao|putinh|putar|^puta|^puto|daputa|foder|fodas|viado|vadia|vagabun|sexo|porn|nazis|hitler|pedofil|pedoph|suicid|penis|vagina|fuck|bitch|cunt|nigg|faggot|whore|slut|rapist|shit|asshole|putain|encul|salop|conn?ard|scheis|fotze|wichs|arschl|hurens|cazzo|stronz|puttan|vaffan|froci|gilipol|cabron|pendej|joder|marico|polla|kurw|pizd|chuj|pierdol|kanker|klootz|neuk/;
export const nomeLimpo = n => { const s = solto(n).replace(/\./g, ''), u = unica(s); return !(FEIO5.test(s) || FEIO.test(s) || FEIO.test(u) || PEDACO.test(s) || PEDACO.test(u)); };
/** Nome que pareceria ser de quem cuida do jogo. PALU fica de fora: é o de quem ainda não tem nome. */
export const nomeEquipe = n => /^(MOPALU|PALU.|ADM|EQUIPE|OFICIAL|OFFICIAL|SUPORTE|SUPPORT|STAFF|MODERADO|MODERATO)/.test(n);
const CONTATO_NOME = n => (n.match(/\d/g) ?? []).length >= 6 || /^(INSTA|WHATS|WPP|ZAPZAP|TELEGRAM|DISCORD|TIKTOK|SNAPCHAT|FACEBOOK)/.test(n);
/** A fala do teclado: devolve {texto} para mandar, ou {nao: motivo}. */
export function fala(s) {
  if (typeof s !== 'string') return {nao: 'vazia'};
  s = s.normalize('NFC').replace(/[\p{C}\u200b-\u200f]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 60);
  if (!s) return {nao: 'vazia'};
  const p = plano(s);
  if (CONTATO.test(p) || (p.match(/\d/g) ?? []).length >= 6) return {nao: 'contato'};
  if (FEIO.test(p) || FEIO.test(unica(p)) || FEIO.test(solto(s)) || FEIO.test(unica(solto(s))) || FEIO.test(p.replace(/(?<=\b\w)[\s.*_-]+(?=\w\b)/g, ''))) return {nao: 'feia'};
  return {texto: s};
}

const ROUPAS = ['hat', 'face', 'neck', 'body', 'back'];
/** O bichinho como os outros veem. Devolve só o que se conhece, ou null. */
export function bicho(o) {
  if (!o || typeof o !== 'object' || !curto(o.f, 4) || typeof o.n !== 'string' || !/^[A-Z0-9.]{1,10}$/.test(o.n) || !/^[A-Z0-9.]{1,10}$/.test(o.j) || !['M', 'F'].includes(o.g)) return null;
  if (!['baby', 'kid', 'teen', 'adult', 'elder', 'secret'].includes(o.st)) return null;
  const w = {};
  for (const k of ROUPAS) if (curto(o.w?.[k])) w[k] = o.w[k];
  return {n: o.n, j: o.j, f: o.f, g: o.g, st: o.st, w, c: /^#[0-9a-f]{3,8}$/i.test(o.c ?? '') ? o.c : null,
    s: inteiro(o.s, 1, 5) ? o.s : 2, nv: inteiro(o.nv, 1, 99) ? o.nv : 1, i: curto(o.i) ? o.i : '',
    p: /^[a-z]{2}$/.test(o.p ?? '') ? o.p : '', dp: /^\d{5}$/.test(o.dp ?? '') ? o.dp : '', bi: /^(gato|cao|coelho|papagaio)\d$/.test(o.bi ?? '') ? o.bi : '', a: curto(o.a) ? o.a : 'normal', d: !!o.d, b: !!o.b};
}
export const lugar = (x, y) => inteiro(x, 0, 175) && inteiro(y, 0, 203);

// O prédio (docs/fluxo/predio.md): oito portas por andar; nos sete primeiros, as portas dos moradores do jogo, como no jogo/predio.js.
export const ANDARES = 28, PORTAS = 8;
export const doJogo = (n, i) => n <= 7 && i < 4 && !(n > 1 && i === (n - 1) * 3 % 4);
export const portaBoa = (n, i, andares) => inteiro(n, 1, andares) && inteiro(i, 0, PORTAS - 1) && !doJogo(n, i);
/** Onde os jogadores se veem: a rua, o saguão, o terraço ou um corredor ("a12"). Dentro, a posição é em pontos da tela. */
export const espaco = (e, andares) => e === 'rua' || e === 'saguao' || e === 'terraco' || typeof e === 'string' && /^a[1-9]\d{0,2}$/.test(e) && +e.slice(1) <= andares;
export const ponto = (x, y) => inteiro(x, -10, 500) && inteiro(y, 0, 200);

const COMODOS = ['quarto', 'quarto2', 'estudio', 'jogos', 'estufa', 'spa', 'banho', 'sala', 'fora', 'escada', 'escada2', 'banho2', 'fora2'];
/** A casa por dentro: os cômodos e os móveis no lugar. */
export function casa(o) {
  if (!o || typeof o !== 'object' || typeof o.cs !== 'object' || !o.cs) return null;
  const cs = {};
  for (const k of COMODOS) {
    const q = o.cs[k];
    if (!q) continue;
    if (!inteiro(q.wall, 0, 60) || !inteiro(q.floor, 0, 60) || !Array.isArray(q.rm) || q.rm.length > 60) return null;
    cs[k] = {wall: q.wall, floor: q.floor, rm: []};
    for (const m of q.rm) { if (!curto(m?.i) || !inteiro(m.x, 0, 14) || !inteiro(m.y, -1, 6)) return null; cs[k].rm.push({i: m.i, x: m.x, y: m.y}); }
  }
  if (!cs.sala || !cs.quarto) return null;
  const conta = v => Object.fromEntries(Object.entries(v && typeof v === 'object' ? v : {}).filter(([k, n]) => nomeia(k) && inteiro(n, 1, 9999)).slice(0, 40));
  return {ap: !!o.ap, n: inteiro(o.n, 0, 999) ? o.n : 0, ...(o.cob ? {cob: true} : {}), cs, fishN: conta(o.fishN), bugN: conta(o.bugN),
    ...(Array.isArray(o.bi) ? {bi: o.bi.slice(0, 6).filter(b => Array.isArray(b) && /^(gato|cao|coelho|papagaio|peixes)$/.test(b[0]) && inteiro(b[1], 0, 9) && inteiro(b[2], 0, 9)).map(b => b.slice(0, 3))} : {})};
}
export const presente = v => (nomeia(v) ? v : null);
export const texto = (v, n) => (typeof v === 'string' ? v.replace(/[^\P{C}\n]/gu, '').trim().slice(0, n) : '');
