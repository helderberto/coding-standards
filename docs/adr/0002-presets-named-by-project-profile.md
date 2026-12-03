# Presets named by project profile

My projects come in three kinds: Node apps (sandwright, corpore api), React apps (corpore web, helderberto.com) and React libraries (use-clipboard-api, use-is-mounted-ref). Every package names its presets after these profiles: `node-app`, `react-app`, `react-library`. A project picks its profile once and uses the same name in every config. An agent never has to guess whether `base`, `strict` or `recommended` fits.

A preset holds only what every project of that kind shares. What belongs to one project stays in it: corpore's import boundaries and formatjs rules, Next.js rules in helderberto.com.
