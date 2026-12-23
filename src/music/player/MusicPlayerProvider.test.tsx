import "fake-indexeddb/auto";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { deleteMusicTrack, listMusicTracks, saveMusicTrack } from "../library/musicLibraryDb";
import type { MusicTrackRecord } from "../library/musicLibraryTypes";
import { MusicPlayerProvider, useMusicPlayer } from "./MusicPlayerProvider";

const QUEUE_IDS = ["track-a", "track-b", "track-c", "track-d"];

function makeTrack(id: string): MusicTrackRecord {
  const blob = new Blob([id], { type: "audio/mpeg" });
  return {
    id,
    fingerprint: id,
    fileName: `${id}.mp3`,
    relativePath: `${id}.mp3`,
    mimeType: "audio/mpeg",
    mediaKind: "audio",
    size: blob.size,
    lastModified: 1,
    importedAt: 1,
    blob,
    title: id,
    artist: null,
    album: null,
    year: null,
    durationSeconds: 180,
    artwork: null,
    isFavorite: false,
  };
}

function PlayerControls() {
  const player = useMusicPlayer();

  const startQueue = async () => {
    const tracks = await listMusicTracks();
    await player.startQueue(QUEUE_IDS, "track-b", null, tracks);
  };

  return (
    <>
      <button type="button" onClick={() => void startQueue()}>
        Start queue
      </button>
      <button type="button" onClick={player.toggleShuffle}>
        Shuffle
      </button>
      <button type="button" onClick={() => player.playNext("track-c")}>
        Play C next
      </button>
      <button type="button" onClick={() => void deleteMusicTrack("track-b")}>
        Delete current
      </button>
      <button type="button" onClick={() => void player.playQueueTrack("track-c")}>
        Play C
      </button>
      <button type="button" onClick={() => void player.playQueueTrack("track-d")}>
        Play D
      </button>
      <button type="button" onClick={player.clearQueue}>
        Clear queue
      </button>
      <output data-testid="queue">{player.queueTracks.map((track) => track.id).join(",")}</output>
      <output data-testid="current">{player.state.currentTrackId ?? "none"}</output>
      <output data-testid="path">{player.playbackPath ?? "none"}</output>
    </>
  );
}

describe("Music Player queue and media lifecycle integration", () => {
  it("keeps the visible Queue in playback order and releases media URLs on deletion and clear", async () => {
    let urlSequence = 0;
    const createObjectURL = vi.fn(() => `blob:1z-music-${++urlSequence}`);
    const revokeObjectURL = vi.fn();

    Object.defineProperty(URL, "createObjectURL", {
      configurable: true,
      writable: true,
      value: createObjectURL,
    });
    Object.defineProperty(URL, "revokeObjectURL", {
      configurable: true,
      writable: true,
      value: revokeObjectURL,
    });

    const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(function (
      this: HTMLMediaElement,
    ) {
      this.dispatchEvent(new Event("play"));
      return Promise.resolve();
    });
    vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(function (
      this: HTMLMediaElement,
    ) {
      this.dispatchEvent(new Event("pause"));
    });
    vi.spyOn(HTMLMediaElement.prototype, "load").mockImplementation(() => undefined);
    vi.spyOn(Math, "random").mockReturnValue(0);

    for (const id of QUEUE_IDS) await saveMusicTrack(makeTrack(id));

    const { unmount } = render(
      <MusicPlayerProvider>
        <PlayerControls />
      </MusicPlayerProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Start queue" }));
    await waitFor(() => {
      expect(screen.getByTestId("current").textContent).toBe("track-b");
      expect(screen.getByTestId("queue").textContent).toBe(QUEUE_IDS.join(","));
      expect(play).toHaveBeenCalledTimes(1);
    });

    fireEvent.click(screen.getByRole("button", { name: "Shuffle" }));
    await waitFor(() => {
      expect(screen.getByTestId("queue").textContent).toBe(
        ["track-a", "track-b", "track-d", "track-c"].join(","),
      );
    });

    fireEvent.click(screen.getByRole("button", { name: "Play C next" }));
    await waitFor(() => {
      expect(screen.getByTestId("queue").textContent).toBe(QUEUE_IDS.join(","));
    });

    fireEvent.click(screen.getByRole("button", { name: "Delete current" }));
    await waitFor(() => {
      expect(screen.getByTestId("current").textContent).toBe("none");
      expect(screen.getByTestId("queue").textContent).toBe(
        ["track-a", "track-c", "track-d"].join(","),
      );
      expect(revokeObjectURL).toHaveBeenCalledWith("blob:1z-music-1");
    });

    fireEvent.click(screen.getByRole("button", { name: "Play C" }));
    await waitFor(() => {
      expect(screen.getByTestId("current").textContent).toBe("track-c");
      expect(play).toHaveBeenCalledTimes(2);
    });

    fireEvent.click(screen.getByRole("button", { name: "Clear queue" }));
    await waitFor(() => {
      expect(screen.getByTestId("current").textContent).toBe("none");
      expect(screen.getByTestId("queue").textContent).toBe("");
      expect(revokeObjectURL).toHaveBeenCalledWith("blob:1z-music-2");
    });

    unmount();
    expect(createObjectURL).toHaveBeenCalledTimes(2);
    expect(revokeObjectURL).toHaveBeenCalledTimes(2);
  });

  it("revokes the previous Blob URL on track switch and the active URL on provider unmount", async () => {
    let urlSequence = 0;
    const createObjectURL = vi.fn(() => `blob:1z-music-${++urlSequence}`);
    const revokeObjectURL = vi.fn();

    Object.defineProperty(URL, "createObjectURL", {
      configurable: true,
      writable: true,
      value: createObjectURL,
    });
    Object.defineProperty(URL, "revokeObjectURL", {
      configurable: true,
      writable: true,
      value: revokeObjectURL,
    });

    const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(function (
      this: HTMLMediaElement,
    ) {
      this.dispatchEvent(new Event("play"));
      return Promise.resolve();
    });
    vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(function (
      this: HTMLMediaElement,
    ) {
      this.dispatchEvent(new Event("pause"));
    });
    vi.spyOn(HTMLMediaElement.prototype, "load").mockImplementation(() => undefined);

    for (const id of QUEUE_IDS) await saveMusicTrack(makeTrack(id));

    const { unmount } = render(
      <MusicPlayerProvider>
        <PlayerControls />
      </MusicPlayerProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Start queue" }));
    await waitFor(() => {
      expect(screen.getByTestId("current").textContent).toBe("track-b");
      expect(screen.getByTestId("queue").textContent).toContain("track-d");
      expect(createObjectURL).toHaveBeenCalledTimes(1);
      expect(play).toHaveBeenCalledTimes(1);
    });

    fireEvent.click(screen.getByRole("button", { name: "Play D" }));
    await waitFor(() => {
      expect(screen.getByTestId("current").textContent).toBe("track-d");
      expect(createObjectURL).toHaveBeenCalledTimes(2);
      expect(play).toHaveBeenCalledTimes(2);
      expect(revokeObjectURL).toHaveBeenCalledWith("blob:1z-music-1");
    });

    unmount();
    expect(revokeObjectURL).toHaveBeenCalledWith("blob:1z-music-2");
    expect(revokeObjectURL).toHaveBeenCalledTimes(2);
  });
  it("switches an interrupted background Web Audio session to Direct Media without overlapping output", async () => {
    const previousAudioContext = Object.getOwnPropertyDescriptor(window, "AudioContext");
    const previousVisibility = Object.getOwnPropertyDescriptor(document, "visibilityState");
    const createdContexts: TestAudioContext[] = [];

    class TestAudioContext extends EventTarget {
      state: AudioContextState = "suspended";
      currentTime = 0;
      destination = {};
      createMediaElementSource = vi.fn(() => ({ connect: vi.fn() }));
      createGain = vi.fn(() => ({
        gain: { value: 1, setTargetAtTime: vi.fn() },
        connect: vi.fn(),
      }));
      createAnalyser = vi.fn(() => ({
        fftSize: 1024,
        smoothingTimeConstant: 0.78,
        frequencyBinCount: 512,
        connect: vi.fn(),
      }));
      resume = vi.fn(async () => {
        this.state = "running";
        this.dispatchEvent(new Event("statechange"));
      });
      close = vi.fn(async () => {
        this.state = "closed";
        this.dispatchEvent(new Event("statechange"));
      });

      constructor() {
        super();
        createdContexts.push(this);
      }
    }

    Object.defineProperty(window, "AudioContext", {
      configurable: true,
      writable: true,
      value: TestAudioContext,
    });
    Object.defineProperty(document, "visibilityState", {
      configurable: true,
      value: "visible",
    });

    const createObjectURL = vi.fn(() => "blob:1z-background");
    const revokeObjectURL = vi.fn();
    Object.defineProperty(URL, "createObjectURL", {
      configurable: true,
      writable: true,
      value: createObjectURL,
    });
    Object.defineProperty(URL, "revokeObjectURL", {
      configurable: true,
      writable: true,
      value: revokeObjectURL,
    });

    const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(function (
      this: HTMLMediaElement,
    ) {
      Object.defineProperty(this, "paused", { configurable: true, value: false });
      this.dispatchEvent(new Event("play"));
      return Promise.resolve();
    });
    vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(function (
      this: HTMLMediaElement,
    ) {
      Object.defineProperty(this, "paused", { configurable: true, value: true });
      this.dispatchEvent(new Event("pause"));
    });
    vi.spyOn(HTMLMediaElement.prototype, "load").mockImplementation(() => undefined);

    for (const id of QUEUE_IDS) await saveMusicTrack(makeTrack(id));

    const { unmount } = render(
      <MusicPlayerProvider>
        <PlayerControls />
      </MusicPlayerProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Start queue" }));
    await waitFor(() => {
      expect(screen.getByTestId("current").textContent).toBe("track-b");
      expect(screen.getByTestId("path").textContent).toBe("web-audio");
    });
    expect(createdContexts).toHaveLength(1);

    Object.defineProperty(document, "visibilityState", {
      configurable: true,
      value: "hidden",
    });
    const activeContext = createdContexts[0];
    if (!activeContext) throw new Error("AudioContext was not created");
    activeContext.state = "suspended";
    activeContext.dispatchEvent(new Event("statechange"));

    await waitFor(() => {
      expect(screen.getByTestId("path").textContent).toBe("direct");
      expect(screen.getByTestId("current").textContent).toBe("track-b");
    });
    expect(play).toHaveBeenCalledTimes(2);

    Object.defineProperty(document, "visibilityState", {
      configurable: true,
      value: "visible",
    });
    fireEvent(document, new Event("visibilitychange"));
    await waitFor(() => {
      expect(screen.getByTestId("path").textContent).toBe("direct");
    });

    unmount();
    if (previousAudioContext) {
      Object.defineProperty(window, "AudioContext", previousAudioContext);
    } else {
      Reflect.deleteProperty(window, "AudioContext");
    }
    if (previousVisibility) {
      Object.defineProperty(document, "visibilityState", previousVisibility);
    } else {
      Object.defineProperty(document, "visibilityState", {
        configurable: true,
        value: "visible",
      });
    }
  });
});
