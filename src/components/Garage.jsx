import { useRef, useState } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { SERVICE_BY_ID, SHOP, inr, priceFor } from "../lib/content";
import { prefersReducedMotion } from "../lib/store";

// Hotspots sit on the photo (x, y in % of the image) and open the matching service.
const SPOTS = [
  { id: "clutch", x: 54.5, y: 64, label: "Engine side: clutch and cables" },
  { id: "brake", x: 63.5, y: 60, label: "Rear brake and footrest" },
  { id: "chain", x: 70, y: 76, label: "Drive chain and sprocket" },
  { id: "puncture", x: 82, y: 82, label: "Rear tyre" },
];

// A real mechanic at work on a real bike. The photo drifts and zooms with the scroll, a light sweep
// crosses it, and the hotspots pulse like a work lamp; tapping one shows the job and its price.
export default function Garage({ band }) {
  const ref = useRef(null);
  const [open, setOpen] = useState("chain");
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const scale = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? [1.04, 1.04] : [1.04, 1.18],
  );
  const x = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? ["0%", "0%"] : ["1.5%", "-3%"],
  );
  const spot = SPOTS.find((s) => s.id === open);
  const job = spot && SERVICE_BY_ID[spot.id];

  return (
    <section id="garage" className="band" aria-labelledby="garage-title">
      <div className="band__head">
        <h2 id="garage-title" className="h2">
          In the garage
        </h2>
        <p className="lede">
          One mechanic stays with your bike from the lift to the road test. Tap
          a glowing point to see what we do there and what it costs.
        </p>
      </div>
      <figure ref={ref} className="garage">
        <div className="garage__frame">
          <motion.div className="garage__zoom" style={{ scale, x }}>
            <img
              className="garage__img"
              src="/garage.webp"
              width="1536"
              height="1024"
              alt="A Spanner Lane mechanic kneeling beside a motorcycle on a lift, tightening a bolt near the engine with a spanner, with a tool wall and tool chest behind him"
              loading="lazy"
            />
            {/* the same photo, cut into soft-edged patches that move on top of it: head, body, arm, wrench */}
            {["body", "head", "arm", "wrench"].map((k) => (
              <span key={k} className={`live live--${k}`} aria-hidden="true" />
            ))}
            <span className="live__light" aria-hidden="true" />
            {SPOTS.map((s) => (
              <button
                key={s.id}
                type="button"
                className={`spot ${open === s.id ? "is-on" : ""}`}
                style={{ left: `${s.x}%`, top: `${s.y}%` }}
                aria-pressed={open === s.id}
                aria-label={`${s.label}: ${SERVICE_BY_ID[s.id].name}`}
                onClick={() => setOpen(s.id)}
              >
                <span className="spot__ring" aria-hidden="true" />
                <span className="spot__dot" aria-hidden="true" />
              </button>
            ))}
          </motion.div>
          <span className="garage__sweep" aria-hidden="true" />
        </div>
        {job && (
          <figcaption className="garage__card" aria-live="polite">
            <p className="garage__where">{spot.label}</p>
            <p className="garage__job">{job.name}</p>
            <p className="garage__text">{job.text}</p>
            <p className="garage__meta">
              <b>{inr(priceFor(job.price, band, job.flat))}</b> labour, about{" "}
              {job.mins} min
              <a className="link" href={`tel:${SHOP.phone.replace(/\s/g, "")}`}>
                Call {SHOP.phoneDisplay}
              </a>
            </p>
          </figcaption>
        )}
      </figure>
    </section>
  );
}
