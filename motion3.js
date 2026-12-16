/* ===== Motion layer 3 ===== */
(() => {
    const $ = s => document.querySelector(s);
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // 1. Request flow (projects section se pehle)
    const projects = $("#projects");
    if (projects) {
        const steps = [["Client", "HTTP request"], ["Controller", "@RestController"], ["Service", "@Service"],
            ["Repository", "@Repository"], ["MySQL", "database"]];
        const notes = ["GET /projects", "Request mapped", "Business logic running", "Query prepared", "200 OK — data returned"];
        const flow = document.createElement("div");
        flow.className = "mx3-flow";
        flow.innerHTML = `<p>HOW A BACKEND REQUEST FLOWS</p><div class="mx3-track">${
            steps.map(([name, tag]) => `<div class="mx3-node"><b>${name}</b><small>${tag}</small></div>`).join("")
        }</div><div class="mx3-status"></div>`;
        projects.before(flow);
        const nodes = flow.querySelectorAll(".mx3-node");
        const status = flow.querySelector(".mx3-status");
        let step = 0, timer;
        const tick = () => {
            nodes.forEach((node, i) => node.classList.toggle("on", i === step));
            status.textContent = `> ${notes[step]}`;
            step = (step + 1) % steps.length;
        };
        tick();
        if (!calm) new IntersectionObserver(([entry]) => {
            clearInterval(timer);
            if (entry.isIntersecting) timer = setInterval(tick, 900);
        }).observe(flow);
    }

    // 2. Section labels "decrypt" hote hain
    if (!calm) {
        const chars = "01<>{}[]/#$%&";
        const scramble = new IntersectionObserver(entries => entries.forEach(({isIntersecting, target}) => {
            if (!isIntersecting) return;
            scramble.unobserve(target);
            const node = target.lastChild, text = node.textContent;
            let shown = 0;
            const timer = setInterval(() => {
                shown += .5;
                node.textContent = [...text].map((c, i) =>
                    i < shown || c === " " ? c : chars[Math.floor(Math.random() * chars.length)]).join("");
                if (shown >= text.length) clearInterval(timer);
            }, 40);
        }), {threshold: 1});
        document.querySelectorAll(".section-kicker").forEach(el => scramble.observe(el));
    }

    // 3. Back to top ring
    const top = document.createElement("button");
    top.className = "mx3-top";
    top.setAttribute("aria-label", "Back to top");
    top.addEventListener("click", () => window.scrollTo({top: 0, behavior: calm ? "auto" : "smooth"}));
    document.body.appendChild(top);
    const update = () => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        top.style.setProperty("--p", `${max > 0 ? (window.scrollY / max) * 100 : 0}%`);
        top.classList.toggle("show", window.scrollY > 500);
    };
    window.addEventListener("scroll", update, {passive: true});
    update();

    // 4. Command menu (Ctrl + K)
    const links = [["About", "#about"], ["Skills", "#skills"], ["Experience", "#experience"],
        ["Projects", "#projects"], ["Education", "#education"], ["Contact", "#contact"]];
    const menu = document.createElement("dialog");
    menu.className = "mx3-menu";
    menu.innerHTML = `<p>JUMP TO</p>${links.map(([name, id]) =>
        `<button data-go="${id}"><span>${name}</span><span>↵</span></button>`).join("")}`;
    const open = document.createElement("button");
    open.className = "mx3-open";
    open.textContent = window.matchMedia("(pointer: fine)").matches ? "Ctrl K · Menu" : "☰ Menu";
    document.body.append(menu, open);
    const toggle = () => menu.open ? menu.close() : menu.showModal();
    open.addEventListener("click", toggle);
    menu.addEventListener("click", e => {
        const item = e.target.closest("[data-go]");
        if (item) {
            menu.close();
            $(item.dataset.go)?.scrollIntoView();
        } else if (e.target === menu) menu.close();
    });
    document.addEventListener("keydown", e => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
            e.preventDefault();
            toggle();
        }
    });
})();