# VETER IPL 2027 development build

Open /ipl27/index.html with a static server from the repository root. The Next export copies this folder through scripts/copy-legacy.mjs. The Games page links to the build. No production configuration, secrets, migrations or user account access required. The preview script uses temporary browser dependencies and publishes only ipl27/. Run node scripts/ipl27.test.cjs for rules or sh scripts/ipl27-preview.sh for Linux browser tests.

Tap Face ball and swing at centre. When bowling, choose a delivery and release at centre. Space also works. Progress is saved at delivery boundaries locally under veter.ipl27.v1. Leaving mid-delivery cancels the delivery. One active match per browser. Local scores are untrusted.

Original procedural models. Three.js r149 extracted from the repository index.html under MIT. The 2027 season uses synthetic squads and generated schedules. This is an arcade simulation with approximate timing and procedural results. No official match data, real-money features, remote ranking, user management or multiplayer. Do not use local scores for rewards.
