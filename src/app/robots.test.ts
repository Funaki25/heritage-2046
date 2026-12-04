import { describe, expect, it } from "vitest";
import robots from "./robots";

describe("robots", () => {
  it("ouvre le musée aux moteurs, ferme l'API du copilote et indique le plan du site", () => {
    expect(robots()).toEqual({
      rules: { userAgent: "*", allow: "/", disallow: "/api/" },
      sitemap: "https://heritage-2046.vercel.app/sitemap.xml",
    });
  });
});
