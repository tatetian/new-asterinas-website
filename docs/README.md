# About the website

Notes on the Asterinas website: what it says, how it looks, how it is built
and published. Start with the one you need:

| Document | Covers |
|---|---|
| [narrative.md](narrative.md) | The story the site tells, section by section, and the rules its copy follows. |
| [design.md](design.md) | The visual system: color, type, widths, components, figures, icons, portraits. |
| [development.md](development.md) | How pages are made, the scripts, common changes, and how to check a change. |
| [deployment.md](deployment.md) | The workflows, the GitHub settings, and moving to `asterinas.github.io`. |

Tools have their own READMEs, next to their code:

- [`tools/thank-you/`](../tools/thank-you/README.md): the contribution
  analyzer behind the Thank-you page.
- [`tools/portraits/`](../tools/portraits/README.md): the prompt and the
  export step for board portraits.
- [`book-theme/`](../book-theme/README.md): the Asterinas Book's theme.

## Open questions

Placeholders still on the site, waiting for a decision:

- **Sponsors:** which organizations are lead sponsors and which are
  sponsors, and their logos (SVG preferred). Both tiers show placeholders.
- **Board:** each member's affiliation and Chinese name. Affiliations read
  "Affiliation", and Chinese pages show the names in English.
- **Thank-you page:** the list of organizations and email domains that
  credit contributors to them (`tools/thank-you/config.toml`).
- **Home:** whether this repository replaces `asterinas/asterinas.github.io`
  ([deployment.md](deployment.md#where-it-is-published)).
