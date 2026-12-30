import assert from "node:assert/strict";
import axios from "axios";
import handler from "./api/gemini.js";
const res = {
  status(code) {
    this.code = code;
    return this;
  },
  end() {},
  json(v) {
    this.body = v;
  },
};
const req = { method: "POST", body: { message: "Teste" } };
delete process.env.GEMINI_API_KEY;
await handler(req, res);
assert.equal(res.code, 503);
process.env.GEMINI_API_KEY = "teste";
axios.post = async () => {
  throw Error("indisponível");
};
await handler(req, res);
assert.equal(res.code, 502);
axios.post = async () => ({
  data: { candidates: [{ content: { parts: [{ text: "Sucesso" }] } }] },
});
await handler(req, res);
assert.deepEqual(res.body, { reply: "Sucesso" });
console.log("Endpoint OK com Gemini simulado");
