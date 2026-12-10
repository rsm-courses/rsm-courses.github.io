---
title: Code Security
summary: Self-guided course on code security for research software, connected to GitHub security tooling.
status: in development
permalink: /courses/code-security/
---

## About this course

This course covers the security practices that matter when you're writing
code for your own research: analysis scripts, data processing pipelines, and
tools other researchers will run. It's connected to RSM's GitHub security
infrastructure (secrets detection, PII scanning, and security hooks), which
acts as a safety net throughout.

**Who this is for:** anyone writing analysis or data-processing code for research. If you're building software that will run as a service (e.g. a
clinical or hospital-facing application), your security needs go beyond what
this course covers. That's planned as a separate, future course.

**Format:** self-guided. Start with the core module, then work through
whichever of the three branches apply to what you're building.

## Modules

1. **[Core: the essentials](./core/)**: what not to commit, gitignore
   basics, the safety-net tooling, and what to do if something goes wrong.
   Everyone starts here (~15–20 min).
2. **[Sensitive data](./sensitive-data/)**: for anyone whose code touches
   patient or personal data.
3. **[Secrets & credentials](./secrets/)**: for anyone connecting to APIs,
   databases, or other external services.
4. **[Sharing & access](./sharing/)**: for anyone with external
   collaborators, public repos, or eventual publication plans.
5. **[If something goes wrong](./incident-response/)**: what to do when a
   mistake happens. Relevant to everyone, regardless of which branches
   apply to you.

_This course is still in development: the core module is being built out
first; the branch modules will follow._