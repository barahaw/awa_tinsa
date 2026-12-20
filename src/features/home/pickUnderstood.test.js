import { describe, it, expect, vi } from "vitest"
import { pickFirstUnderstood } from "./pickUnderstood.js"

describe("pickFirstUnderstood", () => {
  it("picks first alternative that returns ok", async () => {
    const understand = vi.fn(async (text) => {
      if (text === "b") return { status: "ok", tx: { type: "cash_sale" } }
      return { status: "fail" }
    })
    const res = await pickFirstUnderstood(["a", "b", "c"], understand, { shopId: "s1" })
    expect(res.alt).toBe("b")
    expect(res.res.status).toBe("ok")
    expect(understand).toHaveBeenCalledTimes(2)
  })

  it("returns null when none understood", async () => {
    const understand = vi.fn(async () => ({ status: "fail" }))
    const res = await pickFirstUnderstood(["a", "b"], understand, {})
    expect(res).toBeNull()
  })
})
