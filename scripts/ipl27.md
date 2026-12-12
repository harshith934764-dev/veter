# VETER IPL 2027 development build

Open /ipl27/index.html with a static server from the repository root. The Next export copies this folder through scripts/copy-legacy.mjs. The Games page links to the build. No production configuration, secrets, migrations or user account access required. The preview script uses temporary browser dependencies and publishes only ipl27/. Run node scripts/ipl27.test.cjs for rules or sh scripts/ipl27-preview.sh for Linux browser tests.

Tap Face ball and swing at centre. When bowling, choose a delivery and release at centre. Space also works. Progress is saved at delivery boundaries locally under veter.ipl27.v1. Leaving mid-delivery cancels the delivery. One active match per browser. Local scores are untrusted.

Original procedural models. Three.js r149 extracted from the repository index.html under MIT. The 2027 season uses synthetic squads and generated schedules. This is an arcade simulation with approximate timing and procedural results. No official match data, real-money features, remote ranking, user management or multiplayer. Do not use local scores for rewards.

Choose Autoplay from the home screen or match setup for automatic toss and ball-by-ball play. Use the in-match Autoplay button between deliveries to start watching a match already underway. Pause and resume retain the pending delivery. Take control switches to manual batting and bowling. Playback speed is stored locally and applies from the next delivery. Run node scripts/ipl27-flow.cjs for deterministic clock and resume checks.

Touch controls are available in manual innings and in both Practice drills. Select a shot and tap Face ball, then Swing in the green zone. Tapping any shot during the delivery both selects it and swings. Bowling locks the delivery, line and field during run-up. Tap Release when the timing marker reaches green. Space works for both timing actions.
