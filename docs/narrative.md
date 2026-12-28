# The narrative

What the website says, in what order, and the rules its copy follows. The
copy itself lives in `_data/home.yml` (landing page), `_data/community.yml`
(Community page) and `_data/i18n.yml` (navigation, footer, shared strings),
each in English (`en`) and Chinese (`zh`).

## Why a new narrative

The old site's line, "Forge the future of Rust OSes", was written years ago,
before the project had much to show. The new site makes a concrete case:
Asterinas is a memory-safe, Linux-compatible kernel that already runs a
Linux distribution, and its use of Rust has produced three ideas no other
kernel has: the framekernel, kernelets and Graft.

## The landing page, top to bottom

1. **Hero.** "A trustworthy OS kernel for the AI era". The tagline says what
   Asterinas is and why it matters now, not how finished it is: words like
   "toward" or "developing" tell readers it isn't ready, and would have to
   change once it is. "Trustworthy" doesn't claim production readiness.
   The lead makes the case: a memory-safe Rust kernel that runs Linux
   programs unmodified, for systems where security matters most: agent
   sandboxing and confidential computing first, then bare-metal servers and
   embodied AI, in the roadmap's order. It must mention Rust, because the
   tagline doesn't. How it gets there (the framekernel) is left to the
   innovations. Two actions:
   *View the code* and *Read the docs*. A gallery of Asterinas NixOS
   screenshots shows it running real software. Its caption sits above the
   pictures, so the first screen says what they are, and the terminal comes
   first: it says "asterinas", while the Firefox one shows the Rust project's
   page and its "Get started" button.
2. **Why Asterinas.** Four features: safety, performance, generality,
   compatibility. Each claims only what the book or a release post backs up:
   the architectures' tiers (`/book/kernel/`), the verified packages and the
   system-call count.
3. **Rethinking the OS kernel in Rust.** The lead opens with Alan Perlis's
   epigram, "A language that doesn't affect the way you think about
   programming is not worth knowing", linked to its source, and ends on
   "three key innovations", in blue. Then three tabs, one per innovation,
   each with a tagline, a paragraph and a diagram:
   - **Framekernel**: the speed of a monolithic kernel, the security of a
     microkernel. All unsafe Rust is confined to OSTD, a small framework;
     the rest of the kernel is safe Rust.
   - **Kernelets**: the Asterinas kernel embedded safely inside Linux, one
     per workload: microVM-grade isolation, without the VM tax. (Not "the
     speed of X, the security of Y": that is the framekernel's line.)
   - **Graft**: Linux's vast driver ecosystem, reused safely and efficiently,
     by running a sandboxed Linux beside Asterinas.
4. **Roadmap.** 2027's goal is Asterinas 1.0.0, the first stable version, for
   agent sandboxing and confidential VMs; later, bare-metal servers, vehicles
   and embodied AI. Version 1.0.0 and production readiness (on x86-64) are one
   milestone: always name them together.
5. **Thank you.** Sponsors in two tiers, *Lead sponsors* and *Sponsors*, and
   links to the parts of the Community page.

The **Community page** (`/community/`) gathers everything about people:

1. **How to contribute.** Issues and discussions, the coding guidelines, the
   RFC process. (Not the book's "Before You Contribute", which is one line.)
2. **Thank you.** The top 10 people, then the top 5 organizations; buttons
   show the rest. The list is short so that it doesn't bury the board. "How
   we count" closes the section, folded: a detail for the few who want it.
3. **Board of governance.** Two co-chairs and three members, with
   pen-and-ink portraits. It isn't under "Thank you": the project would be
   thanking its own leaders.

## Rules for the copy

- **Asterinas is not production-ready.** No download buttons, release tags
  or "get started" calls to action. The hero links to the code and the docs.
  The gallery's caption has a small *Try it* link to the book's Asterinas
  NixOS page, which says so too and shows how to run it in a VM.
- **Kernelets and Graft "will launch soon".** The site launches before them:
  no status badges, no links to their prototypes or papers, no performance
  figures. (The "2M+ lines of Linux driver code" figure was removed on
  purpose; don't bring it back.)
- **OSTD is "safe + unsafe Rust"**, never just "unsafe Rust". The kernel
  above it is "safe Rust only".
- **Graft is "Graft"** in both languages, with the anchor `#graft`.
- **Every page exists in both languages.** A change to `en` copy needs the
  same change to `zh`. Blog posts are English only; the Chinese blog list
  says so.
- **Terms.** Asterinas = 星绽; framekernel = 框内核; Kernelets = Kernelet
  (in Chinese, the English word); Graft = Graft. Board = 理事会, co-chair =
  联合主席 (not "co-president"), member = 理事.
- **Names of people and organizations** are written as they write them.
  Board members are listed co-chairs first, then members, each group by
  family name.

## The brief

The original brief for the redesign, kept for reference:

- Same stack as the old site: Jekyll for the site and blog, mdBook for the
  documentation.
- Three main pages: the landing page, the Thank-you page (credit to
  individual contributors and their organizations) and the documentation.
- Works on every width, from desktop to phone.
- Keeps the Asterinas logo and blue as the main color; light or dark
  background were both open.
- A new narrative that highlights the newer work (Kernelets and Graft).
- A new look: minimalist, modern, solid, creative, with good taste.
- New artwork: icons, figures and diagrams.
