import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform, useInView } from "framer-motion";

const palette = [
  { name: "Αιγαίο", hex: "#0B3D5C", role: "Δομή & σκιά" },
  { name: "Αλάτι", hex: "#F3EDE3", role: "Επιφάνειες" },
  { name: "Τεαλ ανέμου", hex: "#2A6F6A", role: "Καθίσματα" },
  { name: "Κρόκος", hex: "#C9892A", role: "Τονισμός" },
  { name: "Driftwood", hex: "#A89278", role: "Ξύλο deck" },
];

const zones = [
  {
    title: "Μπαρ",
    text: "Το shack μένει η καρδιά του χώρου — με φρέσκο ασβέστη, σταθερό πάγκο από μασίφ ξύλο και ενιαία σκαμπό σε τεαλ / άμμο.",
    image: "/renovation/vorias-after-bar.png",
    alt: "Ανακαινισμένο μπαρ με ξύλινο πάγκο και σκαμπό",
  },
  {
    title: "Lounge",
    text: "Χαμηλά καθίσματα σε ζώνες: director chairs σε συντονισμένη παλέτα, χαλιά γιούτας, και μαλακά μαξιλάρια αντί για τυχαία μίξη.",
    image: "/renovation/vorias-after-lounge.png",
    alt: "Lounge ζώνη με σκίαστρα και χαμηλά καθίσματα",
  },
  {
    title: "Σκιά",
    text: "Από λεπτά πανιά σε σύρματα → δομημένα shade sails σε Αιγαίο & κρόκο πάνω σε ξύλινο σκελετό. Ίδια ζωντάνια, καλύτερη αντοχή.",
    image: "/renovation/vorias-after-hero.png",
    alt: "Δομημένα πανιά σκίασης πάνω από το deck",
  },
];

const moves = [
  {
    from: "Φθαρμένο λευκό χρώμα, ανοιχτό DIY",
    to: "Ασβεστωμένο ξύλο, καθαρή γεωμετρία shack",
  },
  {
    from: "Πολύχρωμα πανιά σε σύρματα",
    to: "Tension sails σε 2–3 χρώματα, σταθερά δοκάρια",
  },
  {
    from: "Μικτά καθίσματα & πλαστικά",
    to: "Ενιαία οικογένεια επίπλων, ζώνες χρήσης",
  },
  {
    from: "Γρασίδι / χώμα / διάσπαρτο deck",
    to: "Συνεχές ξύλινο δάπεδο + πράσινο περίγραμμα",
  },
  {
    from: "Χρώμα παντού, χωρίς ιεραρχία",
    to: "Ουδέτερη βάση, χρώμα στα υφάσματα & τονισμούς",
  },
];

function FadeIn({
  children,
  className = "",
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-8% 0px" });

  return (
    <motion.div
      ref={ref}
      className={className}
      initial={{ opacity: 0, y: 28 }}
      animate={inView ? { opacity: 1, y: 0 } : undefined}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export default function Renovation() {
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroScale = useTransform(scrollYProgress, [0, 1], [1, 1.08]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.35]);
  const [compare, setCompare] = useState(55);

  useEffect(() => {
    document.title = "ΒΟΡΙΑΣ — Πρόταση ανακαίνισης";
  }, []);

  return (
    <div className="reno">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500&family=Source+Sans+3:wght@400;500;600&display=swap');

        .reno {
          --ink: #132229;
          --salt: #f3ede3;
          --foam: #e8f0ed;
          --aegean: #0b3d5c;
          --teal: #2a6f6a;
          --saffron: #c9892a;
          --wood: #a89278;
          --sand: #d9cbb8;
          --muted: #5c6a70;
          font-family: "Source Sans 3", system-ui, sans-serif;
          color: var(--ink);
          background:
            radial-gradient(1200px 600px at 10% -10%, rgba(42, 111, 106, 0.12), transparent 55%),
            radial-gradient(900px 500px at 100% 20%, rgba(201, 137, 42, 0.1), transparent 50%),
            linear-gradient(180deg, #f7f3ec 0%, #eef4f2 42%, #f3ede3 100%);
          min-height: 100vh;
          overflow-x: hidden;
        }

        .reno * { box-sizing: border-box; }

        .reno-display {
          font-family: "Cormorant Garamond", Georgia, serif;
          font-weight: 600;
          letter-spacing: -0.02em;
          line-height: 0.95;
        }

        .reno a { color: inherit; }

        .reno-nav {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          z-index: 5;
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1.25rem 1.5rem;
          color: var(--salt);
        }

        .reno-nav-brand {
          font-family: "Cormorant Garamond", Georgia, serif;
          font-size: 1.35rem;
          font-weight: 700;
          letter-spacing: 0.18em;
          text-transform: uppercase;
        }

        .reno-nav a {
          font-size: 0.85rem;
          font-weight: 500;
          letter-spacing: 0.04em;
          text-decoration: none;
          opacity: 0.9;
        }

        .reno-hero {
          position: relative;
          min-height: 100svh;
          display: grid;
          align-items: end;
          color: var(--salt);
          isolation: isolate;
        }

        .reno-hero-media {
          position: absolute;
          inset: 0;
          z-index: -1;
          overflow: hidden;
        }

        .reno-hero-media img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center 45%;
        }

        .reno-hero-scrim {
          position: absolute;
          inset: 0;
          background:
            linear-gradient(180deg, rgba(11, 61, 92, 0.25) 0%, rgba(11, 61, 92, 0.15) 35%, rgba(19, 34, 41, 0.78) 100%),
            linear-gradient(90deg, rgba(19, 34, 41, 0.35) 0%, transparent 55%);
        }

        .reno-hero-content {
          width: min(720px, 100%);
          padding: 6.5rem 1.5rem 3.25rem;
        }

        .reno-brand {
          font-family: "Cormorant Garamond", Georgia, serif;
          font-size: clamp(3.6rem, 12vw, 7.5rem);
          font-weight: 700;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          margin: 0 0 0.85rem;
          text-shadow: 0 2px 28px rgba(0,0,0,0.25);
        }

        .reno-hero h1 {
          font-family: "Cormorant Garamond", Georgia, serif;
          font-size: clamp(1.55rem, 3.6vw, 2.35rem);
          font-weight: 500;
          font-style: italic;
          margin: 0 0 0.85rem;
          max-width: 18ch;
          line-height: 1.15;
        }

        .reno-hero p {
          margin: 0 0 1.6rem;
          max-width: 34ch;
          font-size: 1.05rem;
          line-height: 1.55;
          color: rgba(243, 237, 227, 0.9);
        }

        .reno-cta {
          display: inline-flex;
          gap: 0.75rem;
          flex-wrap: wrap;
        }

        .reno-btn {
          appearance: none;
          border: 0;
          cursor: pointer;
          text-decoration: none;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 0.85rem 1.35rem;
          font-family: inherit;
          font-size: 0.92rem;
          font-weight: 600;
          letter-spacing: 0.02em;
          transition: transform 0.25s ease, background 0.25s ease, color 0.25s ease;
        }

        .reno-btn:hover { transform: translateY(-1px); }

        .reno-btn-primary {
          background: var(--saffron);
          color: #1a1408;
        }

        .reno-btn-ghost {
          background: transparent;
          color: var(--salt);
          box-shadow: inset 0 0 0 1.5px rgba(243, 237, 227, 0.65);
        }

        .reno-section {
          padding: clamp(3.5rem, 8vw, 6.5rem) 1.5rem;
          width: min(1120px, 100%);
          margin: 0 auto;
        }

        .reno-kicker {
          font-size: 0.78rem;
          font-weight: 600;
          letter-spacing: 0.16em;
          text-transform: uppercase;
          color: var(--teal);
          margin: 0 0 0.75rem;
        }

        .reno-section h2 {
          font-family: "Cormorant Garamond", Georgia, serif;
          font-size: clamp(2.1rem, 5vw, 3.4rem);
          font-weight: 600;
          margin: 0 0 0.9rem;
          line-height: 1.05;
          max-width: 16ch;
        }

        .reno-lead {
          margin: 0;
          max-width: 42ch;
          font-size: 1.08rem;
          line-height: 1.6;
          color: var(--muted);
        }

        .reno-compare {
          position: relative;
          width: min(1120px, calc(100% - 2rem));
          margin: 0 auto;
          aspect-ratio: 16 / 9;
          overflow: hidden;
          background: #1a2a32;
          user-select: none;
          touch-action: none;
        }

        .reno-compare img {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          pointer-events: none;
        }

        .reno-compare-after {
          clip-path: inset(0 0 0 var(--pos));
        }

        .reno-compare-label {
          position: absolute;
          top: 1rem;
          z-index: 2;
          padding: 0.35rem 0.7rem;
          font-size: 0.75rem;
          font-weight: 600;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          background: rgba(19, 34, 41, 0.72);
          color: var(--salt);
          backdrop-filter: blur(6px);
        }

        .reno-compare-label.before { left: 1rem; }
        .reno-compare-label.after { right: 1rem; }

        .reno-compare-handle {
          position: absolute;
          top: 0;
          bottom: 0;
          left: var(--pos);
          width: 2px;
          background: var(--salt);
          z-index: 3;
          transform: translateX(-50%);
        }

        .reno-compare-knob {
          position: absolute;
          top: 50%;
          left: 50%;
          width: 44px;
          height: 44px;
          border-radius: 50%;
          transform: translate(-50%, -50%);
          background: var(--salt);
          color: var(--aegean);
          display: grid;
          place-items: center;
          font-size: 1.1rem;
          box-shadow: 0 8px 24px rgba(0,0,0,0.28);
        }

        .reno-compare input[type="range"] {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          opacity: 0;
          cursor: ew-resize;
          z-index: 4;
          margin: 0;
        }

        .reno-moves {
          display: grid;
          gap: 0;
          margin-top: 2.5rem;
          border-top: 1px solid rgba(11, 61, 92, 0.15);
        }

        .reno-move {
          display: grid;
          grid-template-columns: 1fr auto 1fr;
          gap: 1rem;
          align-items: center;
          padding: 1.15rem 0;
          border-bottom: 1px solid rgba(11, 61, 92, 0.12);
        }

        .reno-move span {
          font-size: 0.98rem;
          line-height: 1.45;
        }

        .reno-move .from { color: var(--muted); }
        .reno-move .to { color: var(--aegean); font-weight: 600; }
        .reno-move .arrow {
          color: var(--saffron);
          font-size: 1.25rem;
        }

        .reno-palette {
          display: grid;
          grid-template-columns: repeat(5, minmax(0, 1fr));
          gap: 0.75rem;
          margin-top: 2.25rem;
        }

        .reno-swatch {
          min-height: 140px;
          display: flex;
          flex-direction: column;
          justify-content: flex-end;
          padding: 0.9rem;
          color: white;
        }

        .reno-swatch.light { color: var(--ink); }

        .reno-swatch strong {
          font-family: "Cormorant Garamond", Georgia, serif;
          font-size: 1.35rem;
          font-weight: 600;
        }

        .reno-swatch small {
          opacity: 0.85;
          font-size: 0.8rem;
        }

        .reno-zone {
          display: grid;
          grid-template-columns: 1.15fr 1fr;
          gap: clamp(1.5rem, 4vw, 3.5rem);
          align-items: center;
          margin-top: 3.5rem;
        }

        .reno-zone:nth-child(even) {
          grid-template-columns: 1fr 1.15fr;
        }

        .reno-zone:nth-child(even) .reno-zone-copy {
          order: 2;
        }

        .reno-zone:nth-child(even) .reno-zone-media {
          order: 1;
        }

        .reno-zone h3 {
          font-family: "Cormorant Garamond", Georgia, serif;
          font-size: clamp(1.8rem, 3.5vw, 2.6rem);
          margin: 0 0 0.75rem;
          font-weight: 600;
        }

        .reno-zone p {
          margin: 0;
          color: var(--muted);
          font-size: 1.05rem;
          line-height: 1.6;
          max-width: 34ch;
        }

        .reno-zone-media {
          overflow: hidden;
          min-height: 280px;
          background: #cfc4b4;
        }

        .reno-zone-media img {
          width: 100%;
          height: 100%;
          min-height: 320px;
          object-fit: cover;
          display: block;
          transition: transform 0.8s ease;
        }

        .reno-zone:hover .reno-zone-media img {
          transform: scale(1.03);
        }

        .reno-principles {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 2rem;
          margin-top: 2.5rem;
        }

        .reno-principles h3 {
          font-family: "Cormorant Garamond", Georgia, serif;
          font-size: 1.7rem;
          margin: 0 0 0.5rem;
        }

        .reno-principles p {
          margin: 0;
          color: var(--muted);
          line-height: 1.55;
          font-size: 0.98rem;
        }

        .reno-close {
          position: relative;
          min-height: 70svh;
          display: grid;
          align-items: end;
          color: var(--salt);
          isolation: isolate;
        }

        .reno-close-media {
          position: absolute;
          inset: 0;
          z-index: -1;
        }

        .reno-close-media img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .reno-close-scrim {
          position: absolute;
          inset: 0;
          background: linear-gradient(180deg, rgba(11,61,92,0.2), rgba(19,34,41,0.82));
        }

        .reno-close-content {
          width: min(720px, 100%);
          padding: 4rem 1.5rem 3rem;
        }

        .reno-close h2 {
          font-family: "Cormorant Garamond", Georgia, serif;
          font-size: clamp(2.2rem, 5vw, 3.6rem);
          margin: 0 0 0.85rem;
          max-width: 14ch;
          line-height: 1.05;
          color: var(--salt);
        }

        .reno-close p {
          margin: 0 0 1.5rem;
          max-width: 36ch;
          color: rgba(243,237,227,0.9);
          line-height: 1.55;
        }

        .reno-footer {
          padding: 1.25rem 1.5rem 2rem;
          text-align: center;
          color: var(--muted);
          font-size: 0.85rem;
        }

        @media (max-width: 860px) {
          .reno-palette { grid-template-columns: repeat(2, minmax(0, 1fr)); }
          .reno-palette > :last-child { grid-column: span 2; }
          .reno-zone,
          .reno-zone:nth-child(even) {
            grid-template-columns: 1fr;
          }
          .reno-zone:nth-child(even) .reno-zone-copy,
          .reno-zone:nth-child(even) .reno-zone-media {
            order: initial;
          }
          .reno-principles { grid-template-columns: 1fr; gap: 1.5rem; }
          .reno-move {
            grid-template-columns: 1fr;
            gap: 0.35rem;
          }
          .reno-move .arrow { transform: rotate(90deg); justify-self: start; }
        }

        @media (max-width: 520px) {
          .reno-hero-content { padding-bottom: 2.5rem; }
          .reno-brand { letter-spacing: 0.08em; }
        }
      `}</style>

      <header className="reno-nav">
        <div className="reno-nav-brand">Βοριάς</div>
        <a href="#proposal">Η πρόταση</a>
      </header>

      <section className="reno-hero" ref={heroRef} aria-label="Hero">
        <motion.div className="reno-hero-media" style={{ scale: heroScale, opacity: heroOpacity }}>
          <img
            src="/renovation/vorias-after-hero.png"
            alt="Πρόταση ανακαίνισης: beach lounge με shade sails και ξύλινο μπαρ"
          />
          <div className="reno-hero-scrim" />
        </motion.div>

        <div className="reno-hero-content">
          <motion.p
            className="reno-brand"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          >
            Βοριάς
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          >
            Ο άνεμος μένει. Ο χώρος ενηλικιώνεται.
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
          >
            Πρόταση ανακαίνισης για το beach bar: ίδια ψυχή kitesurf & καλοκαιριού, καθαρότερη δομή, σκιά και επίπλωση.
          </motion.p>
          <motion.div
            className="reno-cta"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.34 }}
          >
            <a className="reno-btn reno-btn-primary" href="#compare">
              Πριν / Μετά
            </a>
            <a className="reno-btn reno-btn-ghost" href="#zones">
              Ζώνες χώρου
            </a>
          </motion.div>
        </div>
      </section>

      <section className="reno-section" id="proposal">
        <FadeIn>
          <p className="reno-kicker">Όραμα</p>
          <h2>Από DIY bohemian σε intentional wind lounge</h2>
          <p className="reno-lead">
            Κρατάμε το παιχνίδι, το χρώμα και τη χαλαρότητα. Αλλάζουμε ό,τι φαίνεται φθαρμένο ή τυχαίο:
            σκιά, deck, μπαρ και επίπλωση μπαίνουν σε μία γλώσσα — σαν να φυσάει ο ίδιος βοριάς παντού.
          </p>
        </FadeIn>

        <FadeIn delay={0.1}>
          <div className="reno-principles">
            <div>
              <h3>Κρατάμε</h3>
              <p>Το shack ως κέντρο, τα πανιά σκιάς, τα χαμηλά καθίσματα, το οικογενειακό / sport vibe.</p>
            </div>
            <div>
              <h3>Ανεβάζουμε</h3>
              <p>Υλικά, φινίρισμα, ενιαίο deck, δομημένη σκιά και συντονισμένη παλέτα υφασμάτων.</p>
            </div>
            <div>
              <h3>Καθαρίζουμε</h3>
              <p>Λιγότερα αντικείμενα στο οπτικό πεδίο, ξεκάθαρες ζώνες bar / lounge / play.</p>
            </div>
          </div>
        </FadeIn>
      </section>

      <section id="compare" aria-label="Σύγκριση πριν και μετά">
        <FadeIn>
          <div
            className="reno-compare"
            style={{ ["--pos" as string]: `${compare}%` }}
          >
            <img
              src="/renovation/vorias-before-overview.png"
              alt="Υφιστάμενη κατάσταση χώρου"
            />
            <img
              className="reno-compare-after"
              src="/renovation/vorias-after-hero.png"
              alt="Πρόταση μετά την ανακαίνιση"
            />
            <span className="reno-compare-label before">Πριν</span>
            <span className="reno-compare-label after">Μετά</span>
            <div className="reno-compare-handle" aria-hidden>
              <div className="reno-compare-knob">↔</div>
            </div>
            <input
              type="range"
              min={4}
              max={96}
              value={compare}
              aria-label="Σύγκριση πριν και μετά"
              onChange={(e) => setCompare(Number(e.target.value))}
            />
          </div>
        </FadeIn>
      </section>

      <section className="reno-section">
        <FadeIn>
          <p className="reno-kicker">Κινήσεις</p>
          <h2>Πέντε αποφάσεις που αλλάζουν τον χαρακτήρα</h2>
          <p className="reno-lead">
            Χωρίς να χαθεί η ανεμελιά του χώρου — απλώς με πιο καθαρή πρόθεση σε κάθε επιφάνεια.
          </p>
        </FadeIn>

        <FadeIn delay={0.08}>
          <div className="reno-moves">
            {moves.map((m) => (
              <div className="reno-move" key={m.from}>
                <span className="from">{m.from}</span>
                <span className="arrow" aria-hidden>
                  →
                </span>
                <span className="to">{m.to}</span>
              </div>
            ))}
          </div>
        </FadeIn>
      </section>

      <section className="reno-section" aria-label="Παλέτα">
        <FadeIn>
          <p className="reno-kicker">Παλέτα</p>
          <h2>Χρώμα σαν άνεμος — όχι σαν καρουζέλ</h2>
          <p className="reno-lead">
            Ουδέτερη βάση σε ξύλο και ασβέστη. Το χρώμα ζει στα sails και τα υφάσματα καθισμάτων, όχι σε κάθε επιφάνεια.
          </p>
        </FadeIn>

        <FadeIn delay={0.1}>
          <div className="reno-palette">
            {palette.map((c) => (
              <div
                key={c.hex}
                className={`reno-swatch${c.hex === "#F3EDE3" || c.hex === "#A89278" ? " light" : ""}`}
                style={{ background: c.hex }}
              >
                <strong>{c.name}</strong>
                <small>{c.role}</small>
              </div>
            ))}
          </div>
        </FadeIn>
      </section>

      <section className="reno-section" id="zones">
        <FadeIn>
          <p className="reno-kicker">Ζώνες</p>
          <h2>Ένας χώρος, τρεις ρυθμοί</h2>
          <p className="reno-lead">
            Μπαρ για ενέργεια, lounge για παραμονή, σκιά ως οροφή τοπίου — όλα στο ίδιο υλικό λεξιλόγιο.
          </p>
        </FadeIn>

        {zones.map((z, i) => (
          <FadeIn key={z.title} delay={0.05 * i}>
            <article className="reno-zone">
              <div className="reno-zone-copy">
                <h3>{z.title}</h3>
                <p>{z.text}</p>
              </div>
              <div className="reno-zone-media">
                <img src={z.image} alt={z.alt} loading="lazy" />
              </div>
            </article>
          </FadeIn>
        ))}
      </section>

      <section className="reno-close" aria-label="Κλείσιμο">
        <div className="reno-close-media">
          <img
            src="/renovation/vorias-after-bar.png"
            alt="Λεπτομέρεια μπαρ μετά την ανακαίνιση"
          />
          <div className="reno-close-scrim" />
        </div>
        <FadeIn>
          <div className="reno-close-content">
            <h2>Έτοιμο για τον επόμενο βοριά</h2>
            <p>
              Επόμενο βήμα: επιλογή υλικών deck & sails, δείγματα υφασμάτων καθισμάτων, και κάτοψη ζωνών πάνω στο υφιστάμενο footprint.
            </p>
            <div className="reno-cta">
              <a className="reno-btn reno-btn-primary" href="#compare">
                Ξανά το πριν / μετά
              </a>
            </div>
          </div>
        </FadeIn>
      </section>

      <footer className="reno-footer">
        ΒΟΡΙΑΣ · Concept ανακαίνισης beach lounge
      </footer>
    </div>
  );
}
