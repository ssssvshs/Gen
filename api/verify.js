const { kv } = require("../lib/store");

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ status: "bad_key" });
  const { key, hwid, product } = req.body || {};
  if (!key || !hwid || !product) return res.json({ status: "bad_key" });

  if (await kv.get("revoked:" + key)) return res.json({ status: "revoked" });

  const raw = await kv.get("key:" + key);
  if (raw === null) return res.json({ status: "bad_key" });

  const [keyProduct, bound, expStr] = String(raw).split("|");
  if (keyProduct !== product) return res.json({ status: "wrong_product" });

  const exp = Number(expStr || 0);
  if (exp && Date.now() > exp) return res.json({ status: "expired" });
  if (bound && bound !== hwid) return res.json({ status: "hwid_mismatch" });

  if (!bound) await kv.set("key:" + key, `${keyProduct}|${hwid}|${expStr || "0"}`);

  const daysLeft = exp ? Math.ceil((exp - Date.now()) / 86400000) : null;
  res.json({ status: "valid", daysLeft });
};
