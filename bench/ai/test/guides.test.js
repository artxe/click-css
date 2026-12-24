import { readFileSync } from "node:fs"
import { describe, expect, test } from "vitest"
const dir = new URL("../guides/", import.meta.url)
const current = readFileSync(new URL("current.md", dir), "utf8")
const units = /** @type {Record<string, string>} */(JSON.parse(readFileSync(new URL("units.json", dir), "utf8")))/**/
const g0 = readFileSync(new URL("g0.md", dir), "utf8")
describe(
	"guides",
	() => {
		test(
			"every unit text is a piece of the current guide",
			() => {
				for (const [ id, text ] of Object.entries(units)) {
					expect(current.includes(text.split("\n")[0] ?? ""), id).toBe(true)
				}
			}
		)
		test(
			"the minimal guide is syntax only and short",
			() => {
				expect(g0.length).toBeLessThan(900)
				expect(g0).not.toContain("reset")
			}
		)
		test(
			"the units hold every non-heading line of the current guide",
			() => {
				const joined = Object.values(units).join("\n")
				const missing = current.split("\n").filter(line => line.trim() && !line.startsWith("#") && !joined.includes(line))
				expect(missing).toEqual([])
			}
		)
	}
)