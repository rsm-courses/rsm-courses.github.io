// Interactive elements for self-guided courses. Plain JavaScript, no
// tracking: answers and ticks stay in the reader's own browser.
//
// Quiz (in a .qmd page):
//
//   ::: {.quiz}
//   Question text.
//
//   - Wrong answer
//       - Feedback shown when this answer is picked.
//   - [Right answer]{.correct}
//       - Feedback shown when this answer is picked.
//   :::
//
// Saved checklist: add .saved to a checklist, e.g. ::: {.checklist .saved}
// Spot the leak: click the lines in a code block that leak something.
//
//   ::: {.spot-leak leaks="2,4"}
//   Instruction text.
//
//   ```r
//   ...code...
//   ```
//
//   - 2: Why line 2 is a problem.
//   - 4: Why line 4 is a problem.
//   :::
//
// Triage: a <form class="triage"> with yes/no questions, see
// courses/code-security/index.qmd.
(function () {
  "use strict";

  function storageGet(key) {
    try { return JSON.parse(window.localStorage.getItem(key)); } catch (e) { return null; }
  }
  function storageSet(key, value) {
    try { window.localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* private mode */ }
  }

  // ---------- Quizzes ----------
  function setupQuiz(quiz, n) {
    var list = quiz.querySelector(":scope > ul");
    if (!list) return;
    var items = Array.prototype.slice.call(list.children);
    var group = "quiz-" + n;

    var options = document.createElement("div");
    options.className = "quiz-options";
    options.setAttribute("role", "radiogroup");

    var feedback = document.createElement("div");
    feedback.className = "quiz-feedback";
    feedback.setAttribute("aria-live", "polite");

    items.forEach(function (li, i) {
      var correct = !!li.querySelector(".correct");
      var sub = li.querySelector("ul");
      var explanation = sub ? sub.textContent.trim() : "";
      if (sub) sub.remove();

      var label = document.createElement("label");
      label.className = "quiz-option";
      var input = document.createElement("input");
      input.type = "radio";
      input.name = group;
      input.value = String(i);
      var text = document.createElement("span");
      text.innerHTML = li.innerHTML;
      label.appendChild(input);
      label.appendChild(text);
      options.appendChild(label);

      input.addEventListener("change", function () {
        options.querySelectorAll(".quiz-option").forEach(function (o) {
          o.classList.remove("is-right", "is-wrong");
        });
        label.classList.add(correct ? "is-right" : "is-wrong");
        feedback.className = "quiz-feedback " + (correct ? "right" : "wrong");
        feedback.innerHTML = "";
        var head = document.createElement("strong");
        head.textContent = correct ? "Correct. " : "Not quite. ";
        feedback.appendChild(head);
        feedback.appendChild(document.createTextNode(explanation || (correct ? "" : "Try again.")));
      });
    });

    list.replaceWith(options);
    quiz.appendChild(feedback);

    var kicker = document.createElement("div");
    kicker.className = "quiz-kicker";
    kicker.innerHTML = '<i class="bi bi-question-circle"></i> Quick check';
    quiz.insertBefore(kicker, quiz.firstChild);
  }

  // ---------- Saved checklists ----------
  function setupChecklist(box, n) {
    var key = "rsm-checklist:" + window.location.pathname + ":" + n;
    var saved = storageGet(key) || [];
    var items = box.querySelectorAll("li");
    var counter = document.createElement("p");
    counter.className = "checklist-count";

    function update() {
      var done = box.querySelectorAll("li.is-done").length;
      counter.textContent = done === items.length
        ? "All done. Nice work."
        : done + " of " + items.length + " done. Your ticks are saved in this browser only.";
    }

    items.forEach(function (li, i) {
      li.setAttribute("role", "checkbox");
      li.setAttribute("tabindex", "0");
      if (saved[i]) li.classList.add("is-done");
      li.setAttribute("aria-checked", saved[i] ? "true" : "false");
      function toggle() {
        var on = !li.classList.contains("is-done");
        li.classList.toggle("is-done", on);
        li.setAttribute("aria-checked", on ? "true" : "false");
        saved[i] = on;
        storageSet(key, saved);
        update();
      }
      li.addEventListener("click", function (e) {
        if (e.target.closest("a")) return;
        toggle();
      });
      li.addEventListener("keydown", function (e) {
        if (e.key === " " || e.key === "Enter") { e.preventDefault(); toggle(); }
      });
    });
    box.appendChild(counter);
    update();
  }

  // ---------- Triage ----------
  function setupTriage(form) {
    var result = form.querySelector(".triage-result");
    function update() {
      var answered = 0;
      var show = {};
      form.querySelectorAll("fieldset").forEach(function (fs) {
        var picked = fs.querySelector("input:checked");
        if (!picked) return;
        answered += 1;
        if (picked.value === "yes") show[fs.dataset.module] = true;
      });
      form.querySelectorAll(".triage-module").forEach(function (m) {
        var always = m.dataset.always === "true";
        m.hidden = !(always || show[m.dataset.module]);
      });
      result.hidden = answered === 0;
    }
    form.addEventListener("change", update);
    form.addEventListener("submit", function (e) { e.preventDefault(); });
    update();
  }

  // ---------- Spot the leak ----------
  function setupSpotLeak(box) {
    var leaks = (box.dataset.leaks || "").split(",").map(function (x) { return parseInt(x, 10); });
    var code = box.querySelector("pre code");
    if (!code) return;
    var lines = Array.prototype.slice.call(code.querySelectorAll(":scope > span[id]"));
    if (!lines.length) return;

    // Explanations from the list "- N: text"
    var reasons = {};
    var list = box.querySelector(":scope > ul");
    if (list) {
      list.querySelectorAll(":scope > li").forEach(function (li) {
        var m = li.textContent.trim().match(/^(\d+)\s*:/);
        if (!m) return;
        // Keep formatting (code, links): strip "N:" from the first text node only
        var holder = li.querySelector(":scope > p") || li;
        var first = holder.firstChild;
        if (first && first.nodeType === 3) first.nodeValue = first.nodeValue.replace(/^\s*\d+\s*:\s*/, "");
        reasons[parseInt(m[1], 10)] = holder.innerHTML;
      });
      list.remove();
    }

    var picked = {};
    var checked = false;
    lines.forEach(function (line, i) {
      var n = i + 1;
      line.classList.add("leak-line");
      line.setAttribute("role", "button");
      line.setAttribute("tabindex", "0");
      line.setAttribute("aria-pressed", "false");
      function toggle() {
        if (checked) return;
        picked[n] = !picked[n];
        line.classList.toggle("is-picked", picked[n]);
        line.setAttribute("aria-pressed", picked[n] ? "true" : "false");
      }
      line.addEventListener("click", toggle);
      line.addEventListener("keydown", function (e) {
        if (e.key === " " || e.key === "Enter") { e.preventDefault(); toggle(); }
      });
    });

    var bar = document.createElement("div");
    bar.className = "leak-bar";
    var check = document.createElement("button");
    check.type = "button";
    check.className = "btn btn-primary btn-sm";
    check.textContent = "Check my answer";
    var reset = document.createElement("button");
    reset.type = "button";
    reset.className = "btn btn-outline-primary btn-sm";
    reset.textContent = "Try again";
    reset.hidden = true;
    var status = document.createElement("span");
    status.className = "leak-status";
    status.setAttribute("aria-live", "polite");
    status.textContent = "Click the lines that leak something.";
    bar.appendChild(status);
    bar.appendChild(check);
    bar.appendChild(reset);

    var out = document.createElement("ol");
    out.className = "leak-explain";
    out.hidden = true;

    var pre = code.closest("div.sourceCode") || code.closest("pre");
    pre.insertAdjacentElement("afterend", bar);
    bar.insertAdjacentElement("afterend", out);

    check.addEventListener("click", function () {
      checked = true;
      var found = 0, wrong = 0;
      lines.forEach(function (line, i) {
        var n = i + 1;
        var isLeak = leaks.indexOf(n) !== -1;
        if (isLeak && picked[n]) { line.classList.add("is-found"); found += 1; }
        else if (isLeak) { line.classList.add("is-missed"); }
        else if (picked[n]) { line.classList.add("is-wrong"); wrong += 1; }
      });
      var perfect = found === leaks.length && wrong === 0;
      if (perfect) {
        status.innerHTML = '<i class="bi bi-check-circle-fill"></i> All correct! You found all ' +
          leaks.length + " leaks and nothing else.";
        status.className = "leak-status is-perfect";
        reset.textContent = "Start over";
      } else {
        status.textContent = "You found " + found + " of " + leaks.length + " leaks" +
          (wrong ? ", and picked " + wrong + " line" + (wrong > 1 ? "s" : "") + " that " + (wrong > 1 ? "are" : "is") + " fine." : ".") +
          " The highlighted lines show what you missed.";
        status.className = "leak-status is-partial";
        reset.textContent = "Try again";
      }
      out.innerHTML = "";
      leaks.forEach(function (n) {
        var li = document.createElement("li");
        li.value = n;
        var b = document.createElement("strong");
        b.textContent = "Line " + n + ": ";
        li.appendChild(b);
        var why = document.createElement("span");
        why.innerHTML = reasons[n] || "";
        li.appendChild(why);
        out.appendChild(li);
      });
      out.hidden = false;
      check.hidden = true;
      reset.hidden = false;
    });

    reset.addEventListener("click", function () {
      checked = false;
      picked = {};
      lines.forEach(function (line) {
        line.classList.remove("is-picked", "is-found", "is-missed", "is-wrong");
        line.setAttribute("aria-pressed", "false");
      });
      out.hidden = true;
      check.hidden = false;
      reset.hidden = true;
      status.textContent = "Click the lines that leak something.";
      status.className = "leak-status";
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll(".quiz").forEach(setupQuiz);
    document.querySelectorAll(".checklist.saved").forEach(setupChecklist);
    document.querySelectorAll("form.triage").forEach(setupTriage);
    document.querySelectorAll(".spot-leak").forEach(setupSpotLeak);
  });
})();
