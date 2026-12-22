"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Photo } from "./photography";
import { Save, type CardActions } from "./cards";
import { ideas } from "./ideas";

// Static layout. Card motion arrives with the owner's animation reference.
const offsets = [-2, -1, 0, 1, 2] as const;

export function Deck({ open, saved, toggle }: CardActions) {
  const [index, setIndex] = useState(0);
  const count = ideas.length;
  const position = (offset: number) => (index + offset + count) % count;
  const current = ideas[index]!;
  return (
    <div className="deck-wrap">
      <ul className="deck">
        {offsets.map((offset) => {
          const idea = ideas[position(offset)]!;
          const centre = offset === 0;
          return (
            <li
              key={offset}
              className="deck-card"
              data-slot={Math.abs(offset)}
              aria-hidden={centre ? undefined : true}
            >
              <button
                type="button"
                className="deck-action"
                tabIndex={centre ? undefined : -1}
                aria-label={centre ? `Explore ${idea.place}` : undefined}
                onClick={() =>
                  centre ? open(idea) : setIndex(position(offset))
                }
              >
                <Photo
                  name={idea.photo}
                  sizes={
                    centre
                      ? "(max-width: 767px) 76vw, 560px"
                      : "(max-width: 767px) 50vw, 240px"
                  }
                />
              </button>
              <p className="deck-tag">
                {idea.days} days · {idea.style}
              </p>
              <p className="deck-text">
                <b>{idea.place}</b>
                <span>{centre ? idea.title : idea.region}</span>
              </p>
              {centre && (
                <Save
                  idea={idea}
                  saved={saved.includes(idea.place)}
                  toggle={() => toggle(idea)}
                />
              )}
            </li>
          );
        })}
      </ul>
      <div className="deck-controls">
        <button
          type="button"
          className="icon-control"
          aria-label="Previous destination"
          onClick={() => setIndex(position(-1))}
        >
          <ArrowLeft size={18} />
        </button>
        <div className="deck-dots">
          {ideas.map((idea, i) => (
            <button
              key={idea.place}
              type="button"
              aria-label={`Show ${idea.place}`}
              aria-current={i === index || undefined}
              onClick={() => setIndex(i)}
            >
              <span />
            </button>
          ))}
        </div>
        <button
          type="button"
          className="icon-control"
          aria-label="Next destination"
          onClick={() => setIndex(position(1))}
        >
          <ArrowRight size={18} />
        </button>
      </div>
      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {index + 1} of {count}: {current.place}, {current.region}
      </p>
    </div>
  );
}
