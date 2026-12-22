import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { FeedbackControls } from "../../components/FeedbackControls";
import { FeedbackProvider } from "../../feedback/FeedbackProvider";
import { PlayingCard } from "./PlayingCard";
import {
  playKingsCupCardDraw,
  prepareKingsCupCardDraw,
  stopKingsCupCardDraw,
} from "./cardDrawAudio";

vi.mock("./cardDrawAudio", () => ({
  playKingsCupCardDraw: vi.fn(),
  prepareKingsCupCardDraw: vi.fn(),
  stopKingsCupCardDraw: vi.fn(),
}));

const CARD = { id: "A-hearts", rank: "A", suit: "hearts" } as const;

describe("King's Cup card-draw feedback", () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.clearAllMocks();
  });

  it("plays on a face-down card activation but not when collecting a revealed card", () => {
    const onActivate = vi.fn();
    const { rerender } = render(
      <FeedbackProvider>
        <PlayingCard card={CARD} isFaceUp={false} isFinished={false} onActivate={onActivate} />
      </FeedbackProvider>,
    );

    expect(prepareKingsCupCardDraw).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByTestId("playing-card"));
    expect(playKingsCupCardDraw).toHaveBeenCalledOnce();
    expect(onActivate).toHaveBeenCalledOnce();

    rerender(
      <FeedbackProvider>
        <PlayingCard card={CARD} isFaceUp={true} isFinished={false} onActivate={onActivate} />
      </FeedbackProvider>,
    );
    fireEvent.click(screen.getByTestId("playing-card"));

    expect(playKingsCupCardDraw).toHaveBeenCalledOnce();
    expect(onActivate).toHaveBeenCalledTimes(2);
  });

  it("does not play while the shared Sound preference is muted", () => {
    render(
      <FeedbackProvider>
        <FeedbackControls />
        <PlayingCard
          card={CARD}
          isFaceUp={false}
          isFinished={false}
          onActivate={vi.fn()}
        />
      </FeedbackProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "ปิดเสียงเกม" }));
    fireEvent.click(screen.getByTestId("playing-card"));

    expect(playKingsCupCardDraw).not.toHaveBeenCalled();
    expect(stopKingsCupCardDraw).toHaveBeenCalled();
  });
});
