const ALPH = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
function genKey() {
  let s = "";
  for (let i = 0; i < 16; i++) {
    if (i > 0 && i % 4 === 0) s += "-";
    s += ALPH[Math.floor(Math.random() * ALPH.length)];
  }
  return s;
}
module.exports = { genKey };
