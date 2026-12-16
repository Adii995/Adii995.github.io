/* ===== Extra motion layer. script.js ke BAAD load karein. ===== */
(() => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const $ = s => document.querySelector(s);
    const $$ = s => document.querySelectorAll(s);

    // AnnSevak logo: do haath-jaisa bowl (daan) + nikalta patta (food rescue) + dil (NGO/community)
    const mark = $(".visual-food .rescue-mark");
    if (mark) mark.innerHTML = `<svg class="as-logo" viewBox="0 0 64 64" aria-hidden="true">
    <rect width="64" height="64" rx="17" fill="#e8f7ec"/>
    <path d="M11 34h42c-1 12-10 19-21 19S12 46 11 34Z" fill="#1d5144"/>
    <path d="M17 39c3 6 8 9 15 9s12-3 15-9" fill="none" stroke="#8ed4b8" stroke-width="3" stroke-linecap="round"/>
    <path d="M31 32C18 32 16 22 17 15c10 0 16 6 14 17Z" fill="#4caf7d"/>
    <path d="M33 32c0-10 6-16 15-15 1 9-5 15-15 15Z" fill="#8bc34a"/>
    <path d="M32 46l-5-5c-3-4 2-7 5-3 3-4 8-1 5 3Z" fill="#ffb74d"/>
  </svg>`;

    // Food rising particles
    const food = $(".visual-food");
    if (food) {
        const flow = document.createElement("div");
        flow.className = "food-flow";
        flow.setAttribute("aria-hidden", "true");
        for (let i = 0; i < 10; i++) {
            const dot = document.createElement("b");
            dot.style.left = `${8 + i * 9}%`;
            dot.style.animationDelay = `${(i * 1.7) % 6}s`;
            flow.appendChild(dot);
        }
        food.appendChild(flow);
    }

    // Tech marquee (stats ke neeche)
    const stats = $(".stats-strip");
    if (stats) {
        const items = ["JAVA", "SPRING BOOT", "HIBERNATE", "JDBC", "MYSQL", "DSA", "OOP", "GIT"]
            .map(t => `<span>${t}</span>`).join("");
        stats.insertAdjacentHTML("afterend",
            `<div class="tech-marquee" aria-hidden="true"><div class="tech-track">${items}${items}</div></div>`);
    }

    // Skill tags ka stagger order
    $$(".tags").forEach(group =>
        group.querySelectorAll(".tag").forEach((tag, i) => tag.style.setProperty("--i", i)));

    // Hero typing line
    const heading = $(".hero h1");
    if (heading) {
        heading.insertAdjacentHTML("afterend",
            `<div class="code-line" aria-hidden="true" style="animation-delay:.44s"><span></span><i></i></div>`);
        const out = $(".code-line span");
        const lines = ["@RestController // Java Backend", "SELECT skills FROM aditya;", "while (alive) { learn(); build(); }"];
        if (calm) out.textContent = lines[0];
        else {
            let line = 0, pos = 0, erasing = false;
            (function type() {
                pos += erasing ? -1 : 1;
                out.textContent = lines[line].slice(0, pos);
                let wait = erasing ? 30 : 65;
                if (!erasing && pos === lines[line].length) {
                    erasing = true;
                    wait = 1700;
                } else if (erasing && pos === 0) {
                    erasing = false;
                    line = (line + 1) % lines.length;
                    wait = 350;
                }
                setTimeout(type, wait);
            })();
        }
    }

    if (calm) return;

    // Stats count-up
    const counter = new IntersectionObserver(entries => entries.forEach(({isIntersecting, target}) => {
        if (!isIntersecting) return;
        counter.unobserve(target);
        const text = target.textContent, end = Number(text), from = end > 1000 ? end - 30 : 0;
        const start = performance.now();
        requestAnimationFrame(function step(now) {
            const p = Math.min(1, Math.max(0, (now - start) / 1400));
            const value = Math.round(from + (end - from) * (1 - Math.pow(1 - p, 3)));
            target.textContent = String(value).padStart(text.length, "0");
            if (p < 1) requestAnimationFrame(step);
        });
    }), {threshold: .6});
    $$(".stat strong").forEach(el => {
        if (/^\d+$/.test(el.textContent)) counter.observe(el);
    });

    if (!fine) return;

    // Skill card glow position
    $$(".skill-card").forEach(card => card.addEventListener("pointermove", e => {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${e.clientX - r.left}px`);
        card.style.setProperty("--my", `${e.clientY - r.top}px`);
    }));

    // Cursor ring
    const ring = document.createElement("div");
    ring.className = "cursor-ring";
    document.body.appendChild(ring);
    let x = 0, y = 0, rx = 0, ry = 0;
    addEventListener("pointermove", e => {
        x = e.clientX;
        y = e.clientY;
        ring.classList.add("on");
        ring.classList.toggle("hovering", !!e.target.closest("a, button"));
    }, {passive: true});
    document.documentElement.addEventListener("pointerleave", () => ring.classList.remove("on"));
    (function follow() {
        rx += (x - rx) * .18;
        ry += (y - ry) * .18;
        ring.style.transform = `translate(${rx}px, ${ry}px)`;
        requestAnimationFrame(follow);
    })();
})();
