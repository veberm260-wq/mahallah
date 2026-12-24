import { json } from "../_lib";

export default function handler() {
  return json({ ok: true, id: "preview" });
}
