"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import CardSwap, { Card, type CardSwapHandle } from "@/components/CardSwap";
import FadeContent from "@/components/FadeContent";
import type { FeaturedCountry } from "../destinations/model";
import { Photo, type Photograph } from "./photography";
import { Save, type CardActions } from "./cards";
import { ideas, type Idea } from "./ideas";

type DeckCard =
  { kind: "idea"; idea: Idea } | { kind: "country"; place: FeaturedCountry };

function cardName(card: DeckCard) {
  return card.kind === "idea" ? card.idea.place : card.place.name;
}

function cardRegion(card: DeckCard) {
  return card.kind === "idea" ? card.idea.region : card.place.context;
}

function scenery(card: DeckCard) {
  return card.kind === "idea" ? card.idea.cover : card.place.photo;
}

function DeckBackground({
  cards,
  index,
  quiet,
}: {
  cards: DeckCard[];
  index: number;
  quiet: boolean;
}) {
  // CardSwap steps through distant dot selections every 110 ms. Don't
  // fetch a new set of backgrounds for each intermediate step.
  const [settled, setSettled] = useState(index);
  useEffect(() => {
    if (index === settled) return;
    const timer = window.setTimeout(() => setSettled(index), quiet ? 0 : 140);
    return () => window.clearTimeout(timer);
  }, [index, quiet, settled]);

  const current = scenery(cards[settled] ?? cards[0]!);
  const previous = scenery(cards[(settled + cards.length - 1) % cards.length]!);
  const next = scenery(cards[(settled + 1) % cards.length]!);
  const target = useRef<HTMLDivElement>(null);
  const [base, setBase] = useState<Photograph>();
  const [incoming, setIncoming] = useState<Photograph>();

  useEffect(() => {
    // Keep an opaque base during a fade. If several cards pass, take only
    // the latest selection when this fade finishes.
    if (incoming && !quiet) return;
    if (base === current && !incoming) return;
    const image = target.current?.querySelector("img");
    if (!image) return;
    let cancelled = false;
    const reveal = async () => {
      try {
        await image.decode();
      } catch {
        // Leave the last good photograph (or the navy band) in place.
        return;
      }
      if (cancelled) return;
      if (quiet || !base) {
        setBase(current);
        setIncoming(undefined);
      } else if (current !== base) {
        setIncoming(current);
      }
    };
    if (image.complete && image.naturalWidth) void reveal();
    image.addEventListener("load", reveal);
    return () => {
      cancelled = true;
      image.removeEventListener("load", reveal);
    };
  }, [base, current, incoming, quiet]);

  // Keep nodes in a stable order so an ongoing CSS fade never restarts.
  const photos = new Set([current, previous, next]);
  if (base) photos.add(base);
  if (incoming) photos.add(incoming);

  return (
    <div
      className="deck-background"
      aria-hidden="true"
      onAnimationEnd={() => {
        if (incoming) setBase(incoming);
        setIncoming(undefined);
      }}
    >
      {[...photos].sort().map((name) => (
        <div
          key={name}
          ref={name === current ? target : undefined}
          className={
            name === incoming ? "incoming" : name === base ? "base" : undefined
          }
        >
          <FadeContent>
            <Photo name={name} decorative lazy sizes="100vw" />
          </FadeContent>
        </div>
      ))}
    </div>
  );
}

export function Deck({
  saved,
  toggle,
  countries = [],
  previewOpen,
  onPreview,
}: Omit<CardActions, "open"> & {
  countries?: FeaturedCountry[];
  previewOpen: boolean;
  onPreview: (place: Idea | FeaturedCountry, source: HTMLButtonElement) => void;
}) {
  const swap = useRef<CardSwapHandle>(null);
  const [index, setIndex] = useState(0);
  const [keyboardFocus, setKeyboardFocus] = useState(false);
  const [quiet, setQuiet] = useState(true);
  const [still, setStill] = useState(true);
  const cards: DeckCard[] = [
    ...ideas.map((idea) => ({ kind: "idea" as const, idea })),
    ...countries.map((place) => ({ kind: "country" as const, place })),
  ];
  const count = cards.length;
  const current = cards[index] ?? cards[0]!;

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const coarse = window.matchMedia("(pointer: coarse)");
    const narrow = window.matchMedia("(max-width: 767px)");
    const update = () => {
      setQuiet(reduce.matches);
      setStill(reduce.matches || coarse.matches || narrow.matches);
    };
    update();
    reduce.addEventListener("change", update);
    coarse.addEventListener("change", update);
    narrow.addEventListener("change", update);
    return () => {
      reduce.removeEventListener("change", update);
      coarse.removeEventListener("change", update);
      narrow.removeEventListener("change", update);
    };
  }, []);

  return (
    <div
      className="deck-wrap"
      onFocus={(event) =>
        setKeyboardFocus(event.target.matches(":focus-visible"))
      }
      onBlur={() => setKeyboardFocus(false)}
    >
      <DeckBackground cards={cards} index={index} quiet={quiet} />
      <CardSwap
        ref={swap}
        className="deck"
        label="Destination cards"
        width={480}
        height={340}
        cardDistance={46}
        verticalDistance={34}
        depth={72}
        skewAmount={4}
        visibleCards={5}
        cardRadius={16}
        delay={2000}
        autoplay={!quiet && !keyboardFocus && !previewOpen}
        pauseOnHover
        draggable={!quiet}
        parallax={still ? 0 : 0.28}
        bounce={0.22}
        hoverSpread={0.08}
        dim={0.28}
        intro={!quiet}
        theme="dark"
        onChange={setIndex}
      >
        {cards.map((card, cardIndex) => {
          const front = cardIndex === index;
          return (
            <Card
              key={card.kind === "idea" ? card.idea.place : card.place.path}
              className="deck-card"
              aria-hidden={front ? undefined : true}
            >
              <button
                type="button"
                aria-haspopup="dialog"
                className="deck-action"
                tabIndex={front ? undefined : -1}
                aria-hidden={front ? undefined : true}
                aria-label={
                  front
                    ? card.kind === "idea"
                      ? `Explore ${card.idea.place}`
                      : card.place.name
                    : undefined
                }
                onClick={(event) => {
                  if (front)
                    onPreview(
                      card.kind === "idea" ? card.idea : card.place,
                      event.currentTarget,
                    );
                }}
              >
                <Photo
                  name={
                    card.kind === "idea" ? card.idea.photo : card.place.photo
                  }
                  lazy={card.kind === "country"}
                  sizes="(max-width: 767px) 82vw, 480px"
                />
              </button>
              <p className="deck-tag">
                {card.kind === "idea"
                  ? `${card.idea.days} days · ${card.idea.style}`
                  : "Destination"}
              </p>
              <p className="deck-text">
                <b>{cardName(card)}</b>
                <span>
                  {front
                    ? card.kind === "idea"
                      ? card.idea.title
                      : card.place.review
                        ? "Draft destination"
                        : "Open destination"
                    : cardRegion(card)}
                </span>
              </p>
              {front && card.kind === "idea" && (
                <span className="deck-save" data-swap-ignore="">
                  <Save
                    idea={card.idea}
                    saved={saved.includes(card.idea.place)}
                    toggle={() => toggle(card.idea)}
                  />
                </span>
              )}
            </Card>
          );
        })}
      </CardSwap>
      <div className="deck-controls">
        <button
          type="button"
          className="icon-control"
          aria-label="Previous destination"
          onClick={() => swap.current?.prev()}
        >
          <ArrowLeft size={18} />
        </button>
        <div className="deck-dots">
          {cards.map((card, i) => (
            <button
              key={card.kind === "idea" ? card.idea.place : card.place.path}
              type="button"
              aria-label={`Show ${cardName(card)}`}
              aria-current={i === index || undefined}
              onClick={() => swap.current?.show(i)}
            >
              <span />
            </button>
          ))}
        </div>
        <button
          type="button"
          className="icon-control"
          aria-label="Next destination"
          onClick={() => swap.current?.next()}
        >
          <ArrowRight size={18} />
        </button>
      </div>
      <p
        className="sr-only"
        aria-live={quiet || keyboardFocus ? "polite" : "off"}
        aria-atomic="true"
      >
        {index + 1} of {count}: {cardName(current)}, {cardRegion(current)}
      </p>
    </div>
  );
}
