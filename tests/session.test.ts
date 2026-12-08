// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";
import {
  loadOrder,
  loadPlayback,
  orderTracks,
  savePlayback,
  shuffleTracks,
} from "../src/persist";
import type { Track } from "../src/types";

const tracks: Track[] = [
  { src: "/a.mp3", title: "A" },
  { src: "/b.mp3", title: "B" },
  { src: "/c.mp3", title: "C" },
];

beforeEach(() => sessionStorage.clear());

describe("shuffleTracks", () => {
  it("returns a permutation and leaves the input untouched", () => {
    const copy = [...tracks];
    const out = shuffleTracks(tracks);
    expect(tracks).toEqual(copy);
    expect(out).toHaveLength(tracks.length);
    expect(out.map((t) => t.src).sort()).toEqual(copy.map((t) => t.src).sort());
  });
});

describe("orderTracks", () => {
  it("keeps the given order when shuffle is off and saves it", () => {
    const out = orderTracks("k1", tracks, false);
    expect(out.map((t) => t.src)).toEqual(["/a.mp3", "/b.mp3", "/c.mp3"]);
    expect(loadOrder("k1")).toEqual(["/a.mp3", "/b.mp3", "/c.mp3"]);
  });

  it("restores a saved shuffled order on the next call", () => {
    sessionStorage.setItem("k2-order", JSON.stringify(["/c.mp3", "/a.mp3", "/b.mp3"]));
    const out = orderTracks("k2", tracks, true);
    expect(out.map((t) => t.src)).toEqual(["/c.mp3", "/a.mp3", "/b.mp3"]);
  });

  it("ignores a saved order that no longer matches the playlist", () => {
    sessionStorage.setItem("k3-order", JSON.stringify(["/a.mp3", "/gone.mp3"]));
    const out = orderTracks("k3", tracks, false);
    expect(out.map((t) => t.src)).toEqual(["/a.mp3", "/b.mp3", "/c.mp3"]);
  });

  it("treats corrupt saved data as no saved order", () => {
    sessionStorage.setItem("k4-order", "{not json");
    expect(loadOrder("k4")).toBeNull();
    sessionStorage.setItem("k4-order", JSON.stringify([1, 2]));
    expect(loadOrder("k4")).toBeNull();
    expect(orderTracks("k4", tracks, false)).toHaveLength(3);
  });
});

describe("playback snapshot", () => {
  it("round-trips through sessionStorage", () => {
    const snap = { src: "/b.mp3", time: 41.5, wasPlaying: true, volume: 0.6, muted: false, prevVolume: 0.6 };
    savePlayback("p1", snap);
    expect(loadPlayback("p1")).toEqual(snap);
  });

  it("drops fields of the wrong type and rejects non-objects", () => {
    sessionStorage.setItem("p2", JSON.stringify({ src: 5, time: "9", wasPlaying: true, volume: 0.2 }));
    expect(loadPlayback("p2")).toEqual({ wasPlaying: true, volume: 0.2 });
    sessionStorage.setItem("p3", "42");
    expect(loadPlayback("p3")).toBeNull();
    expect(loadPlayback("missing")).toBeNull();
  });
});

