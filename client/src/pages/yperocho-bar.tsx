import { useEffect, useRef, useState } from "react";
import "./yperocho-bar.css";

const HERO_IMG =
  "https://images.unsplash.com/photo-1572116469696-31de0f17cc34?auto=format&fit=crop&w=2400&q=80";
const SEA_IMG =
  "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=2000&q=80";
const COCKTAIL_IMG =
  "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=1200&q=80";
const BAR_DETAIL_IMG =
  "https://images.unsplash.com/photo-1470337458703-46ad1756a187?auto=format&fit=crop&w=1600&q=80";

const SIGNATURES = [
  {
    name: "Αλμύρα",
    note: "Τζιν · μαραθόσπορος · εσπεριδοειδή · αλατισμένο μέλι",
  },
  {
    name: "Δειλινό",
    note: "Ούζο · ροδάκινο · λεμόνι · ανθός πορτοκαλιάς",
  },
  {
    name: "Βόρεια",
    note: "Ρούμι · σύκο · καρυδιά · πικρή σοκολάτα",
  },
];

export default function YperochoBar() {
  const [scrolled, setScrolled] = useState(false);
  const [visible, setVisible] = useState<Record<string, boolean>>({});
  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.target.id) {
            setVisible((prev) => ({ ...prev, [entry.target.id]: true }));
          }
        });
      },
      { threshold: 0.18 }
    );

    Object.values(sectionRefs.current).forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const setRef = (id: string) => (el: HTMLElement | null) => {
    sectionRefs.current[id] = el;
  };

  return (
    <div className="yp-root">
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,600;0,700;1,400&family=Manrope:wght@400;500;600;700&display=swap"
      />

      <header className={`yp-nav ${scrolled ? "yp-nav--solid" : ""}`}>
        <a className="yp-nav__brand" href="#top">
          ΥΠΕΡΟΧΟ
        </a>
        <nav className="yp-nav__links" aria-label="Κύρια πλοήγηση">
          <a href="#atmosfaira">Ατμόσφαιρα</a>
          <a href="#pota">Ποτά</a>
          <a href="#episkepsi">Επίσκεψη</a>
        </nav>
        <a className="yp-nav__cta" href="#episkepsi">
          Κράτηση
        </a>
      </header>

      <main id="top">
        <section className="yp-hero" aria-label="Αρχική">
          <div className="yp-hero__media" aria-hidden="true">
            <img src={HERO_IMG} alt="" className="yp-hero__img" />
            <div className="yp-hero__veil" />
            <div className="yp-hero__grain" />
          </div>

          <div className="yp-hero__content">
            <p className="yp-hero__brand yp-reveal yp-reveal--1">ΥΠΕΡΟΧΟ</p>
            <h1 className="yp-hero__headline yp-reveal yp-reveal--2">
              Το φως του δειλινού,<br />σε κάθε ποτήρι.
            </h1>
            <p className="yp-hero__lede yp-reveal yp-reveal--3">
              Cocktail bar στη Βόρεια Εύβοια — αλμύρα, ξύλο και αργές νύχτες δίπλα στη θάλασσα.
            </p>
            <div className="yp-hero__actions yp-reveal yp-reveal--4">
              <a className="yp-btn yp-btn--primary" href="#pota">
                Δες το μενού
              </a>
              <a className="yp-btn yp-btn--ghost" href="#episkepsi">
                Πώς θα έρθεις
              </a>
            </div>
          </div>

          <div className="yp-hero__scroll" aria-hidden="true">
            <span>Κύλησε</span>
            <div className="yp-hero__scroll-line" />
          </div>
        </section>

        <section
          id="atmosfaira"
          ref={setRef("atmosfaira")}
          className={`yp-section yp-atmosphere ${visible.atmosfaira ? "is-visible" : ""}`}
        >
          <div className="yp-atmosphere__copy">
            <p className="yp-eyebrow">Ατμόσφαιρα</p>
            <h2 className="yp-title">
              Ένα μπαρ φτιαγμένο<br />για να μένεις.
            </h2>
            <p className="yp-body">
              Ζεστό ξύλο, χαμηλό φως και ηχός από κύματα. Το Υπέροχο είναι ο χώρος όπου η μέρα
              κλείνει αργά — με ποτά που μυρίζουν νησί και παρέες που δεν βιάζονται.
            </p>
          </div>
          <div className="yp-atmosphere__visual">
            <img src={SEA_IMG} alt="Ακτή στο φως του δειλινού" />
            <div className="yp-atmosphere__inset">
              <img src={BAR_DETAIL_IMG} alt="Λεπτομέρεια από το μπαρ" />
            </div>
          </div>
        </section>

        <section
          id="pota"
          ref={setRef("pota")}
          className={`yp-section yp-drinks ${visible.pota ? "is-visible" : ""}`}
        >
          <div className="yp-drinks__header">
            <p className="yp-eyebrow">Υπογραφές</p>
            <h2 className="yp-title">Τρία ποτά που αξίζει να δοκιμάσεις πρώτα.</h2>
          </div>

          <div className="yp-drinks__layout">
            <ul className="yp-drinks__list">
              {SIGNATURES.map((drink, i) => (
                <li
                  key={drink.name}
                  className="yp-drink"
                  style={{ transitionDelay: `${i * 120}ms` }}
                >
                  <span className="yp-drink__index">0{i + 1}</span>
                  <div>
                    <h3 className="yp-drink__name">{drink.name}</h3>
                    <p className="yp-drink__note">{drink.note}</p>
                  </div>
                </li>
              ))}
            </ul>
            <figure className="yp-drinks__photo">
              <img src={COCKTAIL_IMG} alt="Cocktail στο Υπέροχο" />
            </figure>
          </div>
        </section>

        <section
          id="episkepsi"
          ref={setRef("episkepsi")}
          className={`yp-section yp-visit ${visible.episkepsi ? "is-visible" : ""}`}
        >
          <p className="yp-eyebrow">Επίσκεψη</p>
          <h2 className="yp-title yp-title--center">Έλα όταν πέσει η μέρα.</h2>
          <p className="yp-body yp-body--center">
            Ανοιχτά κάθε βράδυ από τις 19:00. Κράτησε τραπέζι ή πέρασε για ένα ποτό στο μπαρ.
          </p>

          <div className="yp-visit__grid">
            <div className="yp-visit__block">
              <h3>Ώρες</h3>
              <p>
                Δευ–Πέμ · 19:00–01:00
                <br />
                Παρ–Σαβ · 19:00–02:30
                <br />
                Κυριακή · 18:00–00:00
              </p>
            </div>
            <div className="yp-visit__block">
              <h3>Τοποθεσία</h3>
              <p>
                Βόρεια Εύβοια
                <br />
                Δίπλα στη θάλασσα
                <br />
                <span className="yp-muted">Η ακριβής διεύθυνση έρχεται σύντομα</span>
              </p>
            </div>
            <div className="yp-visit__block">
              <h3>Επικοινωνία</h3>
              <p>
                <a href="tel:+302200000000">+30 220 000 0000</a>
                <br />
                <a href="mailto:hello@yperocho.bar">hello@yperocho.bar</a>
              </p>
            </div>
          </div>

          <a className="yp-btn yp-btn--primary yp-btn--wide" href="mailto:hello@yperocho.bar?subject=Κράτηση">
            Κλείσε τραπέζι
          </a>
        </section>
      </main>

      <footer className="yp-footer">
        <p className="yp-footer__brand">ΥΠΕΡΟΧΟ</p>
        <p className="yp-footer__meta">Cocktail bar · Βόρεια Εύβοια</p>
      </footer>
    </div>
  );
}
