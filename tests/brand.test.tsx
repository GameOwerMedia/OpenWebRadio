// @vitest-environment node
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { OverPlayer } from "../src/OverPlayer";

const tracks = [{ src: "/audio/track-01.mp3", title: "Opening Theme" }];

describe("brand label", () => {
  it("defaults to the project name", () => {
    const html = renderToString(
      createElement(OverPlayer, { tracks, autoplay: false, shuffle: false, storageKey: "brand-default" })
    );
    expect(html).toContain("OpenWebRadio");
  });

  it("can be overridden", () => {
    const html = renderToString(
      createElement(OverPlayer, {
        tracks,
        autoplay: false,
        shuffle: false,
        storageKey: "brand-custom",
        brandLabel: "MyRadio",
      })
    );
    expect(html).toContain("MyRadio");
    expect(html).not.toContain("OpenWebRadio");
  });
});

