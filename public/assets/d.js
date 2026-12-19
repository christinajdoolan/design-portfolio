/* Version D extras: words fill in as you read, cards stack, footer fills with clay */
(() => {
  const M = window.Motion;
  if (!M || !M.hasGsap || M.reduceMotion) return;
  const { $, $$, splitWords } = M;

  // Statement: each word goes from faint to solid as you scroll past
  const fill = $("[data-fill]");
  if (fill) {
    const words = splitWords(fill);
    gsap.fromTo(words, { opacity: 0.14 }, {
      opacity: 1, ease: "none", stagger: 0.05,
      scrollTrigger: { trigger: fill, start: "top 78%", end: "bottom 45%", scrub: true },
    });
  }

  // Cards: as the next card slides over, the one beneath settles back
  if (matchMedia("(min-width: 861px)").matches) {
    const cards = $$(".card");
    cards.forEach((card, i) => {
      const next = cards[i + 1];
      if (!next) return;
      gsap.to(card, {
        scale: 0.93, filter: "brightness(0.82)", ease: "none",
        scrollTrigger: { trigger: next, start: "top bottom", end: "top 90px", scrub: true },
      });
    });
  }

  // Contact: a clay circle rises from the bottom and fills the footer
  const contact = $(".contact");
  if (contact) {
    gsap.timeline({ scrollTrigger: { trigger: contact, start: "top 85%", end: "top 5%", scrub: 0.6 } })
      .fromTo(".contact-fill", { clipPath: "circle(0% at 50% 100%)" }, { clipPath: "circle(140% at 50% 100%)", ease: "power1.in" }, 0)
      .fromTo(contact, { color: "#22201C" }, { color: "#F7F4EE", ease: "none" }, 0.35);
  }
})();
