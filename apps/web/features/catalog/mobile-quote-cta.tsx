"use client";

import { useEffect, useState } from "react";

export function MobileQuoteCta() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const inline = document.querySelector(".detail-mobile-inline");
    const itinerary = document.querySelector(
      "section[aria-labelledby=itinerary]",
    );
    const planner = document.getElementById("trip-planner");
    const enquiry = document.getElementById("enquiry");
    if (!inline) return;
    const update = () => {
      const inlineBox = inline.getBoundingClientRect();
      const enquiryBox = enquiry?.getBoundingClientRect();
      const enquiryVisible = Boolean(
        enquiryBox &&
        enquiryBox.top < window.innerHeight &&
        enquiryBox.bottom > 0,
      );
      const timeline = itinerary?.getBoundingClientRect();
      const coversDays =
        timeline &&
        timeline.top < window.innerHeight &&
        timeline.bottom > window.innerHeight - 100;
      const plannerBox = planner?.getBoundingClientRect();
      const editing =
        plannerBox &&
        plannerBox.top < window.innerHeight &&
        plannerBox.bottom > 0;
      setVisible(
        inlineBox.bottom < 0 && !enquiryVisible && !coversDays && !editing,
      );
    };
    const observer = new IntersectionObserver(update, { threshold: 0 });
    observer.observe(inline);
    if (enquiry) observer.observe(enquiry);
    if (planner) observer.observe(planner);
    const size = new ResizeObserver(update);
    if (itinerary) size.observe(itinerary);
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, { passive: true });
    update();
    return () => {
      observer.disconnect();
      size.disconnect();
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update);
    };
  }, []);

  return (
    <div
      className={visible ? "detail-mobile-cta is-visible" : "detail-mobile-cta"}
    >
      <a href="#enquiry" className="quote-primary">
        Request a quote
      </a>
    </div>
  );
}
