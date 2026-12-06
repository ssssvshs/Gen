const { kv } = require("../lib/store");
const { genKey } = require("../lib/key");

module.exports = async (req, res) => {
  const { secret, product, n, days } = req.query;
  if (secret !== process.env.ADMIN_SECRET) return res.json({ status: "no_auth" });
  if (!product) return res.json({ status: "no_product" });

  const count = Math.min(50, Number(n || 1));
  const d = Number(days || 0);
  const exp = d ? Date.now() + d * 86400000 : 0;

  const keys = [];
  for (let i = 0; i < count; i++) {
    const k = genKey();
    await kv.set("key:" + k, `${product}|${exp}`);
    keys.push(k);
  }
  const list = (await kv.get("products")) || "";
  const arr = list.split(",").filter(Boolean);
  if (!arr.includes(product)) {
    arr.push(product);
    await kv.set("products", arr.join(","));
  }
  res.json({ status: "ok", product, days: d, keys });
};
