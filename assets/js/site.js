(function () {
  "use strict";

  function titleCase(value) {
    if (value === "awards") return "Awards & Recognitions";
    return value
      .replace(/\b\w/g, function (letter) { return letter.toUpperCase(); })
      .replace(/\b(Ieee|Acm|Chi|Vis|Tvcg|Vgtc|Ai|Nlp|Gis|Ui|Hci|Lbw|Iui|Cridc|Cscw|Pacm|Cagis|Arxiv|Doi|Osf|IiP|Iip)\b/gi, function (term) {
        var key = term.toLowerCase();
        var special = {
          osf: "OSF",
          arxiv: "arXiv",
          cagis: "CaGIS",
          pacm: "PACM",
          tvcg: "TVCG",
          vgtc: "VGTC",
          cridc: "CRIDC",
          iui: "IUI",
          lbw: "LBW",
          cscw: "CSCW",
          hci: "HCI",
          chi: "CHI",
          vis: "VIS",
          ieee: "IEEE",
          acm: "ACM",
          ai: "AI",
          nlp: "NLP",
          gis: "GIS",
          ui: "UI",
          doi: "DOI",
          pvldb: "PVLDB",
          nlviz: "NLVIZ",
          uspto: "USPTO",
          sigmod: "SIGMOD",
          mlbd: "MLBD"
        };
        return special[key] || term.toUpperCase();
      });
  }

  function isExternalHref(href) {
    if (!href || href.charAt(0) === "#" || href.indexOf("mailto:") === 0 || href.indexOf("tel:") === 0 || href.indexOf("javascript:") === 0) {
      return false;
    }
    if (href.charAt(0) === "/" || href.indexOf("./") === 0 || href.indexOf("../") === 0) {
      return false;
    }
    try {
      var url = new URL(href, window.location.origin);
      return url.origin !== window.location.origin;
    } catch (error) {
      return false;
    }
  }

  function isPdfHref(href) {
    if (!href) return false;
    try {
      return /\.pdf$/i.test(new URL(href, window.location.origin).pathname);
    } catch (error) {
      return /\.pdf($|[?#])/i.test(href);
    }
  }

  function initExternalLinks() {
    document.querySelectorAll("a[href]").forEach(function (anchor) {
      var href = anchor.getAttribute("href");
      if (isExternalHref(href) || isPdfHref(href)) {
        anchor.setAttribute("target", "_blank");
        anchor.setAttribute("rel", "noopener");
      } else if (anchor.getAttribute("target") === "_blank") {
        anchor.removeAttribute("target");
        if (anchor.getAttribute("rel") === "noopener") anchor.removeAttribute("rel");
      }
    });
  }

  function initThemeToggle(button) {
    var preference = window.matchMedia("(prefers-color-scheme: dark)");

    function hasStoredPreference() {
      try {
        var stored = localStorage.getItem("datavisards-theme");
        return stored === "light" || stored === "dark";
      } catch (error) {
        return false;
      }
    }

    function updateLabel() {
      var isDark = document.documentElement.dataset.theme === "dark";
      var nextTheme = isDark ? "light" : "dark";
      button.setAttribute("aria-label", "Switch to " + nextTheme + " theme");
      button.setAttribute("aria-pressed", isDark);
      button.querySelector(".theme-toggle-icon").textContent = isDark ? "☀" : "☾";
    }

    button.addEventListener("click", function () {
      var nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = nextTheme;
      try {
        localStorage.setItem("datavisards-theme", nextTheme);
      } catch (error) {
        // The selected theme still applies for this page when storage is unavailable.
      }
      updateLabel();
    });

    function syncSystemTheme(event) {
      if (hasStoredPreference()) return;
      document.documentElement.dataset.theme = event.matches ? "dark" : "light";
      updateLabel();
    }

    if (preference.addEventListener) preference.addEventListener("change", syncSystemTheme);
    else preference.addListener(syncSystemTheme);

    updateLabel();
  }

  function initFilters(root) {
    var items = Array.prototype.slice.call(root.parentElement.querySelectorAll("[data-filter-item]"));
    var search = root.querySelector("[data-filter-search]");
    var facets = Array.prototype.slice.call(root.querySelectorAll("[data-filter-facet]"));
    var count = root.querySelector("[data-filter-count]");
    var clear = root.querySelector("[data-filter-clear]");
    var empty = root.parentElement.querySelector("[data-filter-empty]");
    var active = {};
    var initial = new URLSearchParams(location.search);

    facets.forEach(function (facet) {
      var key = facet.getAttribute("data-filter-facet");
      var values = {};
      active[key] = new Set((initial.get(key) || "").toLowerCase().split(",").filter(Boolean));
      items.forEach(function (item) {
        (item.dataset[key] || "").split("||").forEach(function (raw) {
          var value = raw.trim();
          if (!value) return;
          var matchKey = value.toLowerCase();
          if (!values[matchKey]) values[matchKey] = { value: matchKey, label: value, count: 0 };
          values[matchKey].count += 1;
        });
      });

      var entries = Object.keys(values).map(function (matchKey) {
        return values[matchKey];
      });
      var typeOrder = [
        "journal",
        "conference",
        "short paper",
        "workshop",
        "demo",
        "poster",
        "preprint",
        "dissertation",
        "dataset",
        "patent"
      ];
      entries.sort(function (a, b) {
        if (key === "year") return b.value.localeCompare(a.value);
        if (key === "type") {
          var aType = typeOrder.indexOf(a.value);
          var bType = typeOrder.indexOf(b.value);
          if (aType === -1) aType = typeOrder.length;
          if (bType === -1) bType = typeOrder.length;
          return aType - bType || a.label.localeCompare(b.label);
        }
        return b.count - a.count || a.label.localeCompare(b.label);
      });

      var maxCount = entries.reduce(function (max, entry) {
        return Math.max(max, entry.count);
      }, 0);
      var previewLimit = 5;

      entries.forEach(function (entry, index) {
        var button = document.createElement("button");
        var widthPct = maxCount ? Math.max(8, Math.round((entry.count / maxCount) * 100)) : 8;
        var bar = document.createElement("span");
        bar.className = "facet-bar";
        bar.style.width = widthPct + "%";
        bar.setAttribute("aria-hidden", "true");

        button.type = "button";
        button.className = "facet-option" + (index >= previewLimit ? " facet-option-extra" : "");
        button.dataset.value = entry.value;
        button.hidden = index >= previewLimit;
        var preserveLabel = key === "venue" || key === "lab" || key === "collaborators" || key === "type" || key === "tags";
        var label = key === "year" ? entry.value : (preserveLabel ? entry.label : titleCase(entry.value));
        button.innerHTML =
          "<span class=\"facet-label\">" + label + "</span>" +
          "<span class=\"facet-count\">(" + entry.count + ")</span>";
        button.appendChild(bar);

        if (active[key].has(entry.value)) button.classList.add("is-active");
        button.addEventListener("click", function () {
          if (active[key].has(entry.value)) active[key].delete(entry.value);
          else active[key].add(entry.value);
          button.classList.toggle("is-active");
          applyFilters();
        });
        facet.appendChild(button);
      });

      if (entries.length > previewLimit) {
        var more = document.createElement("button");
        var hasHiddenActive = entries.some(function (entry, index) {
          return index >= previewLimit && active[key].has(entry.value);
        });
        more.type = "button";
        more.className = "facet-more";
        more.textContent = "More…";
        more.addEventListener("click", function () {
          var expanded = facet.classList.toggle("is-expanded");
          facet.querySelectorAll(".facet-option-extra").forEach(function (button) {
            button.hidden = !expanded;
          });
          more.textContent = expanded ? "Less" : "More…";
        });
        facet.appendChild(more);
        if (hasHiddenActive) more.click();
      }
    });

    function applyFilters() {
      var query = (search.value || "").trim().toLowerCase();
      var visible = 0;

      items.forEach(function (item) {
        var text = Object.keys(item.dataset).map(function (key) {
          return item.dataset[key];
        }).join(" ").toLowerCase();
        var matches = !query || text.indexOf(query) !== -1;

        Object.keys(active).forEach(function (key) {
          if (!active[key].size) return;
          var itemValues = (item.dataset[key] || "").toLowerCase().split("||");
          var hasMatch = Array.from(active[key]).some(function (value) {
            return itemValues.indexOf(value) !== -1;
          });
          if (!hasMatch) matches = false;
        });

        item.hidden = !matches;
        if (matches) visible += 1;
      });

      root.parentElement.querySelectorAll("[data-filter-group]").forEach(function (group) {
        group.hidden = !group.querySelector("[data-filter-item]:not([hidden])");
      });

      count.textContent = visible + " of " + items.length + " shown";
      clear.hidden = !query && !Object.keys(active).some(function (key) {
        return active[key].size > 0;
      });
      if (empty) empty.hidden = visible !== 0;

      var params = new URLSearchParams();
      if (query) params.set("q", query);
      Object.keys(active).forEach(function (key) {
        if (active[key].size) params.set(key, Array.from(active[key]).join(","));
      });
      history.replaceState(null, "", location.pathname + (params.toString() ? "?" + params.toString() : ""));
    }

    if (initial.get("q")) search.value = initial.get("q");

    search.addEventListener("input", applyFilters);
    clear.addEventListener("click", function () {
      search.value = "";
      Object.keys(active).forEach(function (key) { active[key].clear(); });
      root.querySelectorAll(".facet-option").forEach(function (button) {
        button.classList.remove("is-active");
      });
      applyFilters();
      search.focus();
    });
    applyFilters();
  }

  function initPhotoCarousel(root) {
    var image = root.querySelector("[data-carousel-image]");
    var caption = root.querySelector("[data-carousel-caption]");
    var strip = root.querySelector(".photo-carousel-thumbs");
    var thumbs = Array.prototype.slice.call(root.querySelectorAll("[data-carousel-thumb]"));
    var index = 0;
    var timer = null;
    var delay = parseInt(root.getAttribute("data-autoplay") || "0", 10);

    function show(nextIndex) {
      if (!thumbs.length) return;
      index = (nextIndex + thumbs.length) % thumbs.length;
      var thumb = thumbs[index];
      image.src = thumb.getAttribute("data-src");
      image.alt = thumb.getAttribute("data-alt") || "";
      caption.textContent = thumb.getAttribute("data-caption") || "";
      thumbs.forEach(function (button, i) {
        button.classList.toggle("is-active", i === index);
      });
      strip.scrollTo({
        left: thumb.offsetLeft - (strip.clientWidth - thumb.offsetWidth) / 2,
        behavior: "smooth"
      });
    }

    function restartTimer() {
      if (!delay) return;
      if (timer) window.clearInterval(timer);
      timer = window.setInterval(function () { show(index + 1); }, delay);
    }

    root.querySelector("[data-carousel-prev]").addEventListener("click", function () {
      show(index - 1);
      restartTimer();
    });
    root.querySelector("[data-carousel-next]").addEventListener("click", function () {
      show(index + 1);
      restartTimer();
    });
    thumbs.forEach(function (thumb, i) {
      thumb.addEventListener("click", function () {
        show(i);
        restartTimer();
      });
    });

    root.addEventListener("mouseenter", function () {
      if (timer) window.clearInterval(timer);
    });
    root.addEventListener("mouseleave", restartTimer);
    restartTimer();
  }

  function githubRepoFromHref(href) {
    try {
      var path = new URL(href, window.location.origin).pathname.replace(/^\/|\/$/g, "").split("/");
      if (path.length >= 2 && path[0] && path[1]) return path[0] + "/" + path[1];
    } catch (error) {}
    return "";
  }

  function cacheGet(key) {
    try {
      var raw = window.localStorage.getItem(key);
      if (!raw) return null;
      var item = JSON.parse(raw);
      if (!item || Date.now() - item.saved > 6 * 60 * 60 * 1000) return null;
      return item.value;
    } catch (error) {
      return null;
    }
  }

  function cacheSet(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify({ value: value, saved: Date.now() }));
    } catch (error) {}
  }

  function showGithubStars(button, count) {
    var slot = button.querySelector(".github-stars");
    var label = button.querySelector("[data-github-stars]");
    if (!slot || !label) return;
    label.textContent = count;
    slot.hidden = false;
  }

  function initGithubStars() {
    document.querySelectorAll("a.software-github").forEach(function (button) {
      var repo = githubRepoFromHref(button.getAttribute("href"));
      if (!repo) return;
      var cacheKey = "gh-stars:" + repo;
      var cached = cacheGet(cacheKey);
      if (cached != null) {
        showGithubStars(button, cached);
        return;
      }
      fetch("https://api.github.com/repos/" + repo)
        .then(function (response) { return response.ok ? response.json() : null; })
        .then(function (data) {
          if (!data || typeof data.stargazers_count !== "number") return;
          cacheSet(cacheKey, data.stargazers_count);
          showGithubStars(button, data.stargazers_count);
        })
        .catch(function () {});
    });
  }

  function initLogoAcronym(el) {
    var items = el.querySelectorAll(".logo-acronym-item");
    if (items.length < 2) return;
    var index = 0;
    setInterval(function () {
      items[index].classList.remove("is-active");
      index = (index + 1) % items.length;
      items[index].classList.add("is-active");
    }, 3000);
  }

  function initLogoExplorer(root) {
    var canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    var partCards = Array.prototype.slice.call(root.querySelectorAll(".logo-story-card[data-part]"));

    function clearActive() {
      delete root.dataset.activePart;
      partCards.forEach(function (card) { card.setAttribute("aria-pressed", "false"); });
    }

    function setPart(part) {
      if (part) root.dataset.activePart = part;
      else delete root.dataset.activePart;
      partCards.forEach(function (card) {
        card.setAttribute("aria-pressed", card.getAttribute("data-part") === part ? "true" : "false");
      });
    }

    function activeFromNode(node) {
      if (!node || !node.closest) return null;
      var part = node.closest("[data-part]");
      if (part && root.contains(part)) {
        return part.getAttribute("data-part");
      }
      return null;
    }

    function applyActive(part) {
      if (part) setPart(part);
      else clearActive();
    }

    root.querySelectorAll(".logo-mark-stack").forEach(function (mark) {
      mark.addEventListener("pointerdown", function (event) {
        event.preventDefault();
      });
    });
    if (canHover) {
      root.querySelectorAll("[data-part]").forEach(function (el) {
        el.addEventListener("pointerenter", function () { applyActive(activeFromNode(el)); });
        el.addEventListener("pointerleave", function (event) {
          applyActive(activeFromNode(event.relatedTarget));
        });
        el.addEventListener("focus", function () { applyActive(activeFromNode(el)); });
        el.addEventListener("blur", function () {
          applyActive(activeFromNode(document.activeElement));
        });
      });
      return;
    }

    partCards.forEach(function (card) {
      card.addEventListener("click", function () {
        var part = card.getAttribute("data-part");
        if (root.dataset.activePart === part) clearActive();
        else setPart(part);
      });
    });
  }

  document.addEventListener("click", function (event) {
    document.querySelectorAll("details.link-menu[open]").forEach(function (menu) {
      if (!menu.contains(event.target)) menu.removeAttribute("open");
    });
  });

  function initSiteNav(nav) {
    var toggle = nav.querySelector("[data-site-nav-toggle]");
    if (!toggle) return;
    document.documentElement.classList.add("js-nav");

    function setOpen(open) {
      nav.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", open);
      toggle.querySelector(".site-nav-toggle-label").textContent = open ? "Close" : "Menu";
    }

    toggle.addEventListener("click", function () {
      setOpen(!nav.classList.contains("is-open"));
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        setOpen(false);
        toggle.focus();
      }
    });
  }

  initExternalLinks();
  document.querySelectorAll("[data-site-nav]").forEach(initSiteNav);
  document.querySelectorAll("[data-theme-toggle]").forEach(initThemeToggle);
  document.querySelectorAll("[data-filter-root]").forEach(initFilters);
  document.querySelectorAll("[data-photo-carousel]").forEach(initPhotoCarousel);
  document.querySelectorAll("[data-logo-acronym]").forEach(initLogoAcronym);
  document.querySelectorAll("[data-logo-explorer]").forEach(function (root) {
    var figures = Array.prototype.slice.call(root.querySelectorAll("[data-logo-mark]"));
    Promise.all(figures.map(function (figure) {
      return fetch(figure.getAttribute("data-logo-mark"))
        .then(function (response) {
          if (!response.ok) throw new Error("logo");
          return response.text();
        })
        .then(function (html) {
          figure.innerHTML = html;
        })
        .catch(function () {});
    })).then(function () {
      initLogoExplorer(root);
    });
  });
  initGithubStars();

  document.querySelectorAll("[data-copy-target]").forEach(function (button) {
    button.addEventListener("click", function () {
      var target = document.getElementById(button.getAttribute("data-copy-target"));
      if (!target) return;
      var original = button.innerHTML;
      navigator.clipboard.writeText(target.textContent.trim()).then(function () {
        button.textContent = "Copied";
        setTimeout(function () {
          button.innerHTML = original;
          var menu = button.closest("details.link-menu");
          if (menu) menu.removeAttribute("open");
        }, 1600);
      });
    });
  });
  // Hero network: the hub's face on the left, a spark for AI on the right and
  // everyone else scattered in between, reshuffled on every visit. Everything
  // drifts a little, can be dragged, and springs back when let go.
  document.querySelectorAll("[data-hero-network]").forEach(function (stage) {
    var svg = stage.querySelector("svg");
    var hubFace = stage.querySelector(".is-hub");
    var aiFace = stage.querySelector(".hero-network-ai");
    var faces = Array.prototype.slice.call(stage.querySelectorAll("a.hero-network-face:not(.is-hub)"));
    if (!svg || !hubFace || !aiFace || !faces.length) return;

    var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var colours = ["blue", "green", "orange", "red"];
    var nodes = [], links = [], dragged = null, visible = true;

    stage.classList.add("is-woven");
    var width = stage.clientWidth, height = stage.clientHeight;

    function random(from, to) {
      return from + Math.random() * (to - from);
    }

    // across and down are fractions of the stage, so a resize keeps the pattern.
    function addNode(face, across, down) {
      var node = { face: face, across: across, down: down, radius: face.offsetWidth / 2, speedX: 0, speedY: 0, phase: random(0, 6.28), pace: random(0.6, 1.2) };
      nodes.push(node);
      return node;
    }

    function distance(a, b) {
      return Math.hypot((a.across - b.across) * width, (a.down - b.down) * height);
    }

    // Scattering: of a few random spots, a node takes the one with the most
    // room between it and everything placed before it. Spots stay inside a
    // lens that is tallest in the middle and closes towards the hub and AI.
    function scatter(face, left, right) {
      var node = addNode(face, 0, 0), widest = -Infinity;
      var edge = node.radius / height;
      for (var tries = 0; tries < 30; tries += 1) {
        var spot = { across: random(left, right) };
        var reach = Math.sqrt(Math.sin(Math.PI * spot.across)) * (0.5 - edge);
        spot.down = 0.5 + random(-reach, reach);
        var gap = Math.min.apply(null, nodes.map(function (other) {
          return other === node ? Infinity : distance(spot, other) - other.radius;
        }));
        if (gap > widest) {
          widest = gap;
          node.across = spot.across;
          node.down = spot.down;
        }
      }
      return node;
    }

    function nearest(node, others) {
      return others.reduce(function (best, other) {
        return distance(node, other) < distance(node, best) ? other : best;
      });
    }

    // Coloured threads pull harder and sit on top of the grey ones. Every
    // thread gets its own bend.
    function tie(from, to, colour) {
      var path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("class", colour ? "strand strand-" + colour : "hero-network-thread");
      svg.insertBefore(path, colour ? null : svg.firstChild);
      links.push({ from: from, to: to, path: path, flows: !!colour, pull: colour ? 0.02 : 0.005, bend: random(-0.15, 0.15) });
    }

    var hub = addNode(hubFace, 0, 0.5);
    var ai = addNode(aiFace, 1, 0.5);
    hub.across = hub.radius / width;
    ai.across = 1 - ai.radius / width;

    // A coloured thread runs from the hub through each member to AI, and each
    // member is tied to the nearest one placed before it.
    var members = [];
    faces.forEach(function (face, index) {
      var member = scatter(face, 0.16, 0.84);
      var colour = colours[index % colours.length];
      tie(hub, member, colour);
      tie(member, ai, colour);
      if (members.length) tie(member, nearest(member, members));
      members.push(member);
    });

    // A handful of dots of different sizes stand for everyone else. Each
    // hangs off the nearest member or dot; a few also reach the hub or AI.
    var branches = members.slice();
    for (var count = Math.round(random(12, 18)); count > 0; count -= 1) {
      var dotFace = document.createElement("span");
      dotFace.className = "hero-network-face hero-network-dot";
      dotFace.setAttribute("aria-hidden", "true");
      dotFace.style.width = dotFace.style.height = Math.round(random(8, 14)) + "px";
      stage.appendChild(dotFace);

      var dot = scatter(dotFace, 0.06, 0.94);
      tie(nearest(dot, branches), dot);
      if (Math.random() < 0.25) tie(hub, dot);
      if (Math.random() < 0.25) tie(dot, ai);
      branches.push(dot);
    }

    function layout() {
      width = stage.clientWidth;
      height = stage.clientHeight;
      nodes.forEach(function (node) {
        node.radius = node.face.offsetWidth / 2;
        node.homeX = node.x = Math.min(Math.max(node.across * width, node.radius), width - node.radius);
        node.homeY = node.y = Math.min(Math.max(node.down * height, node.radius), height - node.radius);
      });
      links.forEach(function (link) {
        link.rest = Math.hypot(link.to.homeX - link.from.homeX, link.to.homeY - link.from.homeY);
      });
    }

    function frame(time) {
      window.requestAnimationFrame(frame);
      if (!visible) return;

      // Every node is pulled towards a point circling its home.
      var drift = still ? 0 : 5;
      nodes.forEach(function (node) {
        var angle = time / 1000 * node.pace + node.phase;
        node.speedX += (node.homeX + Math.sin(angle) * drift - node.x) * 0.03;
        node.speedY += (node.homeY + Math.cos(angle) * drift - node.y) * 0.03;
      });

      // Threads are springs: stretched ones pull their two ends together.
      links.forEach(function (link) {
        var gapX = link.to.x - link.from.x, gapY = link.to.y - link.from.y;
        var length = Math.hypot(gapX, gapY) || 1;
        var tug = (length - link.rest) * link.pull / length;
        link.from.speedX += gapX * tug;
        link.from.speedY += gapY * tug;
        link.to.speedX -= gapX * tug;
        link.to.speedY -= gapY * tug;
      });

      nodes.forEach(function (node) {
        if (node !== dragged) {
          node.speedX *= 0.86;
          node.speedY *= 0.86;
          node.x += node.speedX;
          node.y += node.speedY;
        }
        node.face.style.transform = "translate(" + (node.x - node.radius).toFixed(1) + "px," + (node.y - node.radius).toFixed(1) + "px)";
      });

      // Coloured threads flow in an S, leaving and arriving level; grey ones
      // are a single arc.
      links.forEach(function (link) {
        var from = link.from, to = link.to, curve;
        if (link.flows) {
          var turn = (from.x + (to.x - from.x) * (0.5 + link.bend)).toFixed(1);
          curve = "C" + turn + " " + from.y.toFixed(1) + " " + turn + " " + to.y.toFixed(1);
        } else {
          curve = "Q" + ((from.x + to.x) / 2 - (to.y - from.y) * link.bend).toFixed(1) +
            " " + ((from.y + to.y) / 2 + (to.x - from.x) * link.bend).toFixed(1);
        }
        link.path.setAttribute("d", "M" + from.x.toFixed(1) + " " + from.y.toFixed(1) +
          curve + " " + to.x.toFixed(1) + " " + to.y.toFixed(1));
      });
    }

    // Dragging; a press that doesn't move is still a click on the link.
    nodes.forEach(function (node) {
      var face = node.face, moved = false, startX = 0, startY = 0;

      face.addEventListener("pointerdown", function (event) {
        if (event.button) return;
        dragged = node;
        moved = false;
        startX = event.clientX;
        startY = event.clientY;
        face.setPointerCapture(event.pointerId);
        face.classList.add("is-dragged");
      });
      face.addEventListener("pointermove", function (event) {
        if (dragged !== node) return;
        if (Math.hypot(event.clientX - startX, event.clientY - startY) > 4) moved = true;
        var box = stage.getBoundingClientRect();
        node.x = event.clientX - box.left;
        node.y = event.clientY - box.top;
        node.speedX = node.speedY = 0;
      });

      function release() {
        if (dragged === node) dragged = null;
        face.classList.remove("is-dragged");
      }
      face.addEventListener("pointerup", release);
      face.addEventListener("pointercancel", release);

      // Otherwise the browser starts dragging the link itself.
      face.addEventListener("dragstart", function (event) { event.preventDefault(); });
      face.addEventListener("click", function (event) {
        if (moved) event.preventDefault();
      });
    });

    layout();
    window.addEventListener("resize", layout);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
      }).observe(stage);
    }
    window.requestAnimationFrame(frame);
  });
}());
