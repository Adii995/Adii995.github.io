/* ===== Motion layer 2. motion.js ke BAAD load karein. ===== */
(() => {
    const $ = s => document.querySelector(s);
    const $$ = s => document.querySelectorAll(s);
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    // AnnSevak ka asli logo
    const food = $(".visual-food");
    if (food) {
        food.querySelector(".visual-title")?.insertAdjacentHTML("beforebegin",
            `<div class="as-brand"><img src="annsevak-logo.png" alt="AnnSevak logo"></div>`);
    }
    if (calm) return;

    // Intro loader
    document.body.classList.add("mx-loading");
    const loader = document.createElement("div");
    loader.className = "mx-loader";
    loader.setAttribute("aria-hidden", "true");
    loader.innerHTML = `<strong>ADITYA<span>.</span></strong><i></i><small>INITIALIZING PORTFOLIO</small>`;
    document.body.appendChild(loader);
    setTimeout(() => {
        loader.classList.add("done");
        document.body.classList.remove("mx-loading");
        setTimeout(() => loader.remove(), 900);
    }, 1500);

    // Aurora background
    document.body.insertAdjacentHTML("beforeend", `<div class="mx-aurora" aria-hidden="true"><b></b><b></b></div>`);

    // Hero particle network
    const hero = $(".hero");
    if (hero) {
        const canvas = document.createElement("canvas");
        canvas.className = "mx-net";
        canvas.setAttribute("aria-hidden", "true");
        hero.insertBefore(canvas, hero.querySelector(".hero-content"));
        const ctx = canvas.getContext("2d");
        const mouse = {x: -999, y: -999};
        let w, h, dots = [], onScreen = true;

        const resize = () => {
            const ratio = Math.min(window.devicePixelRatio || 1, 2);
            w = hero.clientWidth;
            h = hero.clientHeight;
            canvas.width = w * ratio;
            canvas.height = h * ratio;
            ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
            dots = Array.from({length: Math.min(90, Math.round(w / 15))}, () => ({
                x: Math.random() * w, y: Math.random() * h,
                vx: (Math.random() - .5) * .45, vy: (Math.random() - .5) * .45
            }));
        };
        const line = (a, b, limit, strength) => {
            const d = Math.hypot(a.x - b.x, a.y - b.y);
            if (d > limit) return;
            ctx.strokeStyle = `rgba(142,212,184,${(1 - d / limit) * strength})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
        };
        const draw = () => {
            if (onScreen) {
                ctx.clearRect(0, 0, w, h);
                dots.forEach((p, i) => {
                    p.x = (p.x + p.vx + w) % w;
                    p.y = (p.y + p.vy + h) % h;
                    ctx.fillStyle = "rgba(185,228,210,.7)";
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, 1.6, 0, Math.PI * 2);
                    ctx.fill();
                    for (let j = i + 1; j < dots.length; j++) line(p, dots[j], 120, .28);
                    line(p, mouse, 190, .75);
                });
            }
            requestAnimationFrame(draw);
        };
        hero.addEventListener("pointermove", e => {
            const r = hero.getBoundingClientRect();
            mouse.x = e.clientX - r.left;
            mouse.y = e.clientY - r.top;
        });
        hero.addEventListener("pointerleave", () => {
            mouse.x = mouse.y = -999;
        });
        new IntersectionObserver(([e]) => {
            onScreen = e.isIntersecting;
        }).observe(hero);
        window.addEventListener("resize", resize);
        resize();
        draw();
    }

    // Text ko words mein todna (em, br jaise tags bane rehte hain)
    const splitWords = (root, wrap) => {
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        const texts = [];
        while (walker.nextNode()) texts.push(walker.currentNode);
        texts.forEach(node => {
            const parts = node.textContent.split(/(\s+)/).filter(Boolean);
            node.replaceWith(...parts.map(part => /^\s+$/.test(part) ? document.createTextNode(part) : wrap(part)));
        });
    };

    // Headings reveal
    $$("main h2").forEach(h2 => {
        let n = 0;
        splitWords(h2, word => {
            const outer = document.createElement("span");
            const inner = document.createElement("i");
            outer.className = "mx-word";
            inner.textContent = word;
            inner.style.setProperty("--w", n++);
            outer.appendChild(inner);
            return outer;
        });
    });

    // About text
    $$(".about-copy p").forEach(p => splitWords(p, word => {
        const span = document.createElement("span");
        span.className = "mx-read";
        span.textContent = word;
        return span;
    }));
    const words = $$(".mx-read");

    // Section-wise entrances
    const inView = new IntersectionObserver(entries => entries.forEach(({isIntersecting, target}) => {
        if (!isIntersecting) return;
        inView.unobserve(target);
        target.classList.add("go");
        target.addEventListener("animationend", function end(e) {
            if (e.target !== target || !e.animationName.startsWith("mx2-")) return;
            target.classList.remove("mx-in", "go");
            target.removeEventListener("animationend", end);
        });
    }), {threshold: .15});
    const enter = (selector, effects, step) => $$(selector).forEach((el, i) => {
        el.classList.add("mx-in");
        el.style.setProperty("--fx", effects[i % effects.length]);
        el.style.setProperty("--d", `${(i % 4) * step}ms`);
        inView.observe(el);
    });
    enter(".stat", ["mx2-pop"], 130);
    enter(".about-facts div", ["mx2-pop"], 130);
    enter(".skill-card", ["mx2-flip"], 140);
    enter(".experience-main > *", ["mx2-right"], 120);
    enter(".timeline-content", ["mx2-right"], 150);
    enter(".timeline-date", ["mx2-left"], 150);
    enter(".learning-list > div", ["mx2-right"], 160);
    enter(".contact-link", ["mx2-flip"], 150);

    // Badi scrolling lines
    const bands = [["#skills", "BUILD ◆ LEARN ◆ SHIP ◆ ", 1], ["#education", "JAVA ◆ SPRING BOOT ◆ BACKEND ◆ ", -1]]
        .map(([before, text, dir]) => {
            const section = $(before);
            if (!section) return null;
            const band = document.createElement("div");
            band.className = "mx-band";
            band.setAttribute("aria-hidden", "true");
            band.innerHTML = `<div>${text.repeat(6)}</div>`;
            section.before(band);
            return {el: band.firstChild, dir};
        }).filter(Boolean);

    // Ghoomti border
    $$(".experience-card, .contact-panel").forEach(card =>
        card.insertAdjacentHTML("beforeend", `<span class="mx-ring" aria-hidden="true"></span>`));

    // Scroll se jude effects
    const onScroll = () => {
        bands.forEach(({el, dir}) => {
            const shift = (window.scrollY * .35) % (el.offsetWidth / 3);
            el.style.transform = `translateX(${dir > 0 ? -shift : shift - el.offsetWidth / 2}px)`;
        });
        const copy = $(".about-copy");
        if (copy) {
            const r = copy.getBoundingClientRect();
            const done = (window.innerHeight * .9 - r.top) / (r.height + window.innerHeight * .2);
            words.forEach((word, i) => word.classList.toggle("lit", i / words.length < done));
        }
    };
    window.addEventListener("scroll", onScroll, {passive: true});
    window.addEventListener("resize", onScroll);
    onScroll();

    if (!fine) return;

    // Magnetic buttons
    $$(".btn, .nav-cta, .project-link").forEach(btn => {
        btn.addEventListener("pointermove", e => {
            const r = btn.getBoundingClientRect();
            btn.style.translate = `${(e.clientX - r.left - r.width / 2) * .22}px ${(e.clientY - r.top - r.height / 2) * .35}px`;
        });
        btn.addEventListener("pointerleave", () => {
            btn.style.translate = "";
        });
    });

    // Click ripple
    addEventListener("pointerdown", e => {
        const ripple = document.createElement("span");
        ripple.className = "mx-ripple";
        ripple.style.left = `${e.clientX}px`;
        ripple.style.top = `${e.clientY}px`;
        ripple.addEventListener("animationend", () => ripple.remove());
        document.body.appendChild(ripple);
    });
})();
