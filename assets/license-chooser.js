/* Interactive license chooser.
 * The whole decision tree lives in TREE below: edit questions, answers and
 * results there. A node is either a question {q, help?, options:[{label, hint?, next, note?}]}
 * or a result {result: true, ...}. `note` on an option is carried into the result.
 */
(function () {
  "use strict";

  var CAL = "https://choosealicense.com/licenses/";

  var TREE = {
    start: {
      q: "What do you want to share?",
      help: "Code, data and documentation are usually licensed separately. A repository can hold more than one license.",
      options: [
        { label: "Software or code", hint: "scripts, packages, pipelines, apps", next: "sensitive" },
        { label: "Data", hint: "a dataset, tables, measurements", next: "data_personal" },
        { label: "Documentation or teaching material", hint: "text, tutorials, slides, figures", next: "docs" },
        { label: "A mix of these", hint: "for example a repository with code, docs and example data", next: "sensitive",
          note: "Your repository mixes code with other material. Use the license below for the code, and CC BY 4.0 for documentation. Run the chooser again for any data." }
      ]
    },

    /* ---------- Data ---------- */
    data_personal: {
      q: "Can the data be traced back to people, such as patients or participants?",
      help: "This includes pseudonymised data. Removing names alone is usually not enough to make data anonymous.",
      options: [
        { label: "Yes, or I'm not sure", next: "r_data_personal" },
        { label: "No, it is fully anonymous or not about people", next: "data_attrib" }
      ]
    },
    data_attrib: {
      q: "Do you require people who reuse the data to credit you?",
      help: "Citation is expected in science anyway. A license that legally requires attribution can make combining many datasets harder.",
      options: [
        { label: "No, I want maximum reuse", next: "r_cc0" },
        { label: "Yes, attribution must be required", next: "r_ccby_data" }
      ]
    },

    /* ---------- Docs ---------- */
    docs: {
      q: "May others change your material and share the changed version under different terms?",
      options: [
        { label: "Yes, as long as they credit me", next: "r_ccby" },
        { label: "Only if they share it under the same license", next: "r_ccbysa" }
      ]
    },

    /* ---------- Software ---------- */
    sensitive: {
      q: "Does the code or its history contain patient data, passwords, API keys or other confidential information?",
      help: "Check the full git history too: deleted files stay in old commits.",
      options: [
        { label: "No", next: "ip" },
        { label: "Yes, but I can remove it before sharing", next: "ip",
          note: "Remove the sensitive content, including from the git history, before you publish. The Code Security course explains how." },
        { label: "Yes, and it can't be removed", next: "r_private" },
        { label: "I don't know", next: "r_check_sensitive" }
      ]
    },
    ip: {
      q: "Could the software be commercialised, patented or spun off, or was it made under an agreement with a company?",
      help: "Think of industry collaborations, contract research, or funding with IP clauses. Publishing it openly first could limit those options.",
      options: [
        { label: "No", next: "funder" },
        { label: "Yes, or I'm not sure", next: "r_tto" }
      ]
    },
    funder: {
      q: "Does your funder, grant or collaboration agreement prescribe a license?",
      options: [
        { label: "Yes, it names a specific license", next: "r_funder" },
        { label: "No, or it only asks for an open source license", next: "deps" },
        { label: "I don't know", next: "deps",
          note: "Check your grant or collaboration agreement for software or open-access clauses before you publish." }
      ]
    },
    deps: {
      q: "Does your project include code copied from, or modified from, a GPL or AGPL licensed project?",
      help: "Simply importing or calling a package (library(x), import x) is different from copying its source code into your project.",
      options: [
        { label: "No, I only import packages, or use none", next: "goal" },
        { label: "Yes, it includes GPL code", next: "r_gpl",
          note: "Because your project contains GPL code, it has to be released under the GPL as well." },
        { label: "Yes, it includes AGPL code", next: "r_agpl",
          note: "Because your project contains AGPL code, it has to be released under the AGPL as well." },
        { label: "I don't know", next: "goal",
          note: "Check the licenses of what you depend on. In R: packageDescription(\"pkg\")$License. In Python: pip-licenses. If you copied code in from elsewhere, check where it came from." }
      ]
    },
    goal: {
      q: "What should others be allowed to do with your code?",
      options: [
        { label: "Anything, including in closed or commercial software, as long as they credit me",
          hint: "permissive", next: "patents" },
        { label: "Use it freely, but changes they distribute must stay open source",
          hint: "copyleft", next: "copyleft_kind" },
        { label: "I'm not sure", next: "r_mit",
          note: "When in doubt, a short permissive license is the most common choice for research code: it removes barriers to reuse and is easy to understand." }
      ]
    },
    patents: {
      q: "Do you want explicit protection against patent claims from contributors?",
      help: "Relevant for larger projects with many contributors, or when companies contribute.",
      options: [
        { label: "No, keep it short and simple", next: "r_mit" },
        { label: "Yes", next: "r_apache" }
      ]
    },
    copyleft_kind: {
      q: "How will people mostly use your software?",
      options: [
        { label: "As a standalone tool, script or application", next: "r_gpl" },
        { label: "As a library that other software builds on", hint: "others may combine it with closed code", next: "r_mpl" },
        { label: "As a web service or online tool", hint: "people use it over a network without downloading it", next: "r_agpl" }
      ]
    },

    /* ---------- Results ---------- */
    r_mit: {
      result: true, name: "MIT License", spdx: "MIT", url: CAL + "mit/", kind: "Permissive",
      why: "Short and widely used. Anyone may use, change and redistribute your code, including commercially, as long as they keep the copyright and license notice.",
      code: true
    },
    r_apache: {
      result: true, name: "Apache License 2.0", spdx: "Apache-2.0", url: CAL + "apache-2.0/", kind: "Permissive",
      why: "Permissive like MIT, plus an explicit patent grant from contributors and a requirement to state significant changes.",
      code: true
    },
    r_gpl: {
      result: true, name: "GNU General Public License v3.0", spdx: "GPL-3.0-or-later", url: CAL + "gpl-3.0/", kind: "Copyleft",
      why: "Anyone may use and change your code, but if they distribute it, or software built from it, they must release the source under the GPL too.",
      code: true
    },
    r_agpl: {
      result: true, name: "GNU Affero General Public License v3.0", spdx: "AGPL-3.0-or-later", url: CAL + "agpl-3.0/", kind: "Strong copyleft",
      why: "Like the GPL, but people who run a changed version as a network service must also share their source code with its users.",
      code: true
    },
    r_mpl: {
      result: true, name: "Mozilla Public License 2.0", spdx: "MPL-2.0", url: CAL + "mpl-2.0/", kind: "Weak copyleft",
      why: "Changes to your files must stay open, but your library can be combined with code under other licenses, including closed source.",
      code: true
    },
    r_cc0: {
      result: true, name: "CC0 1.0 (public domain dedication)", spdx: "CC0-1.0", url: CAL + "cc0-1.0/", kind: "Data",
      why: "Waives your rights as far as the law allows, so the data can be reused and combined without conditions. Scientific norms still ask people to cite you.",
      data: true
    },
    r_ccby_data: {
      result: true, name: "Creative Commons Attribution 4.0", spdx: "CC-BY-4.0", url: CAL + "cc-by-4.0/", kind: "Data",
      why: "Anyone may reuse and adapt the data, provided they credit you.",
      data: true
    },
    r_ccby: {
      result: true, name: "Creative Commons Attribution 4.0", spdx: "CC-BY-4.0", url: CAL + "cc-by-4.0/", kind: "Documentation",
      why: "Anyone may share and adapt your material for any purpose, as long as they credit you. The usual choice for open educational material and documentation.",
      docs: true
    },
    r_ccbysa: {
      result: true, name: "Creative Commons Attribution-ShareAlike 4.0", spdx: "CC-BY-SA-4.0", url: CAL + "cc-by-sa-4.0/", kind: "Documentation",
      why: "Like CC BY, but adapted versions must be shared under the same license.",
      docs: true
    },
    r_data_personal: {
      result: true, stop: true, name: "Don't publish this data openly",
      why: "Data about people falls under privacy law (GDPR), and pseudonymised data still counts as personal data. An open license is not the right tool here.",
      steps: [
        "Talk to your data steward or privacy officer about how this data may be shared.",
        "Consider controlled access through a repository that supports it, or sharing only metadata or synthetic data.",
        "You can still share the analysis code: run the chooser again for the code."
      ]
    },
    r_private: {
      result: true, stop: true, name: "Keep the code private for now",
      why: "Code that contains sensitive information that can't be removed should not be published, so an open license doesn't apply.",
      steps: [
        "Keep the repository private and limit access to the people who need it.",
        "If you want to share part of it later, split the sensitive parts off into a separate private repository.",
        "The Code Security course covers secrets, sensitive data and what to do if something leaked."
      ]
    },
    r_check_sensitive: {
      result: true, stop: true, name: "Check first, then come back",
      why: "Once code is public, anything in it, including its git history, should be considered leaked.",
      steps: [
        "Search the code and the full git history for data files, passwords, tokens and connection strings.",
        "Use a secret scanner such as gitleaks or GitHub secret scanning.",
        "Work through the Code Security course, then run the chooser again."
      ]
    },
    r_tto: {
      result: true, stop: true, name: "Talk to the technology transfer office first",
      why: "When software may have commercial value or falls under an agreement with a company, choosing an open license yourself could give away rights that are not only yours to give.",
      steps: [
        "Contact your institution's technology transfer office before you publish or license the code.",
        "Check any collaboration, contract research or funding agreements for IP clauses.",
        "An open license can often still be an option afterwards: they can help you choose."
      ]
    },
    r_funder: {
      result: true, name: "Use the license your funder or agreement requires", kind: "Required",
      why: "Agreements you signed take precedence over a general recommendation.",
      steps: [
        "Use exactly the license named, including its version.",
        "If it conflicts with licenses of code you included, ask your funder or the technology transfer office."
      ]
    }
  };

  var root = document.getElementById("license-chooser");
  if (!root) return;

  var path = []; // list of {node, option}

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  function currentId() {
    if (!path.length) return "start";
    var last = path[path.length - 1];
    return TREE[last.node].options[last.option].next;
  }

  function writeHash() {
    var h = path.map(function (p) { return p.option; }).join(".");
    history.replaceState(null, "", h ? "#lc=" + h : location.pathname + location.search);
  }

  function readHash() {
    var m = location.hash.match(/^#lc=([\d.]+)$/);
    if (!m) return;
    var node = "start";
    m[1].split(".").forEach(function (i) {
      var n = TREE[node];
      if (!n || n.result || !n.options[+i]) return;
      path.push({ node: node, option: +i });
      node = n.options[+i].next;
    });
  }

  function nextSteps(r) {
    if (r.steps) return r.steps;
    var s = [];
    if (r.code) {
      s.push('Add a file named <code>LICENSE</code> to the root of your repository with the <a href="' + r.url + '">full license text</a>. On GitHub, "Add file" → "Create new file" → type <code>LICENSE</code> offers a template.');
      s.push("Fill in the copyright line. For work done as an employee, the copyright usually belongs to your employer rather than to you; check this if you are unsure.");
      s.push('Set <code>license: ' + r.spdx + '</code> in your <code>CITATION.cff</code>, so the license shows up when people cite your software.');
      s.push('Declare it in your package metadata: in an R package <code>License:</code> in <code>DESCRIPTION</code>, in Python <code>license = "' + r.spdx + '"</code> in <code>pyproject.toml</code>.');
      s.push("Mention the license at the bottom of your README.");
    } else if (r.data) {
      s.push('Choose the license when you deposit the data in a repository such as Zenodo, DataverseNL or a domain repository. Pick <strong>' + esc(r.spdx) + '</strong> there.');
      s.push("If the data lives in a git repository, add a <code>LICENSE</code> file (or a <code>data/LICENSE</code> next to the data when the code has its own license).");
      s.push("Describe how to cite the data in your README or a <code>CITATION.cff</code>.");
    } else if (r.docs) {
      s.push('State the license where people see it: on the page footer, in the slides, or in the README, for example "Text and figures are licensed under ' + esc(r.spdx) + '".');
      s.push("In a repository with code, keep the code license in <code>LICENSE</code> and say in the README which parts fall under " + esc(r.spdx) + ".");
    }
    return s;
  }

  function render() {
    var id = currentId();
    var node = TREE[id];
    var html = "";

    if (path.length) {
      html += '<ol class="lc-trail">';
      path.forEach(function (p, i) {
        var n = TREE[p.node];
        html += '<li><button type="button" class="lc-trail-q" data-goto="' + i + '" title="Change this answer">'
          + '<span class="lc-trail-question">' + esc(n.q) + '</span>'
          + '<span class="lc-trail-answer">' + esc(n.options[p.option].label) + '</span></button></li>';
      });
      html += "</ol>";
    }

    if (!node.result) {
      html += '<div class="lc-card" role="group" aria-labelledby="lc-q">'
        + '<div class="lc-step">Question ' + (path.length + 1) + '</div>'
        + '<h3 id="lc-q" class="lc-question" tabindex="-1">' + esc(node.q) + '</h3>'
        + (node.help ? '<p class="lc-help">' + esc(node.help) + '</p>' : "")
        + '<div class="lc-options">';
      node.options.forEach(function (o, i) {
        html += '<button type="button" class="lc-option" data-option="' + i + '">'
          + '<span class="lc-option-label">' + esc(o.label) + '</span>'
          + (o.hint ? '<span class="lc-option-hint">' + esc(o.hint) + '</span>' : "")
          + '</button>';
      });
      html += "</div></div>";
    } else {
      var notes = path.map(function (p) { return TREE[p.node].options[p.option].note; }).filter(Boolean);
      html += '<div class="lc-card lc-result' + (node.stop ? " lc-stop" : "") + '">'
        + '<div class="lc-step">' + (node.stop ? "Before you choose a license" : "Suggested license") + '</div>'
        + '<h3 class="lc-question" tabindex="-1">' + esc(node.name) + '</h3>'
        + (node.spdx ? '<p class="lc-badges"><span class="pill pill-status">' + esc(node.kind) + '</span> <span class="pill">SPDX: ' + esc(node.spdx) + '</span></p>' : "")
        + '<p class="lc-why">' + esc(node.why) + '</p>';
      if (notes.length) {
        html += '<div class="lc-notes"><strong>Also note</strong><ul>'
          + notes.map(function (n) { return "<li>" + esc(n) + "</li>"; }).join("") + "</ul></div>";
      }
      var steps = nextSteps(node);
      if (steps.length) {
        html += "<h4>Next steps</h4><ol class=\"lc-next\">" + steps.map(function (s) { return "<li>" + s + "</li>"; }).join("") + "</ol>";
      }
      if (node.url) {
        html += '<p><a class="btn btn-primary" href="' + node.url + '">Read the ' + esc(node.spdx) + ' license text</a></p>';
      }
      html += "</div>";
    }

    html += '<div class="lc-controls">'
      + (path.length ? '<button type="button" class="btn btn-outline-secondary btn-sm" data-action="back">← Back</button>' : "")
      + (path.length ? '<button type="button" class="btn btn-link btn-sm" data-action="restart">Start over</button>' : "")
      + "</div>";

    root.innerHTML = html;
    writeHash();
  }

  root.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.option !== undefined) {
      path.push({ node: currentId(), option: +b.dataset.option });
    } else if (b.dataset.goto !== undefined) {
      path = path.slice(0, +b.dataset.goto);
    } else if (b.dataset.action === "back") {
      path.pop();
    } else if (b.dataset.action === "restart") {
      path = [];
    } else {
      return;
    }
    render();
    var q = root.querySelector(".lc-question");
    if (q) q.focus({ preventScroll: true });
    var top = root.getBoundingClientRect().top;
    if (top < 0) root.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  readHash();
  render();
})();
