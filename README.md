# VETER AI

[Open VETER AI](https://theveter.in/) · [Chat workspace](https://theveter.in/veter-ai.html) · [Language guide](https://theveter.in/learn.html) · [Test runs](https://github.com/harshith934764-dev/veter/actions)

VETER AI is a web app for asking questions, writing code and creating images. This repository also contains the Veter programming language, its C++ compiler, a browser editor and a collection of games.

[![VETER AI homepage with a chat box and shortcuts for photos, coding and learning](.github/veter-ai.jpg)](https://theveter.in/)

## Try it in one minute

1. Open [VETER AI](https://theveter.in/) and choose **Learn SQL**.
2. Edit the suggested question, then use the arrow to open the chat workspace.
3. Review your draft and send it. Try asking for a second example with two tables and three rows each.

Guest chats disappear on reload. Photo generation requires sign-in and depends on provider availability. Public photo queues can expose prompts and images to volunteers, so keep personal information out of them.

## Follow a request through the code

| Step | Implementation |
| --- | --- |
| Choose a mode and write a draft | [React and TypeScript composer](components/Ask.tsx) |
| Transfer the draft to the chat tab and render replies | [Browser client](assets/js/veter-ai.js) |
| Handle requests and connect to model providers | [Python and FastAPI service](veter-ai-api/main.py) |
| Export the Next.js site alongside standalone HTML apps | [Export script](scripts/copy-legacy.mjs) |

## Run the website locally

Install Node.js 22 with npm and Python 3. From a terminal, run the following commands.

```bash
git clone https://github.com/harshith934764-dev/veter.git
cd veter
npm install
npm run build
python -m http.server 8000 --bind 127.0.0.1 --directory out
```

Open [the local homepage](http://127.0.0.1:8000/). Use the full build to include the chat workspace, browser games and documentation. For work on React pages alone, use `npm run dev`.

The static server does not run a model. Chat and image features can contact external services. See [AI setup](VETER_AI_SETUP.md) before configuring a separate API. Keep provider keys on the server.

## Run a Veter program

Save this example as `sum.vtr` in the repository root.

```text
do add(first, second)
give first + second
end
remember total as add(20, 22)
display total
```

With a C++20 compiler on Linux, run these commands. The program prints `42`.

```bash
g++ -std=c++20 downloads/veter_core_1_0.cpp -o /tmp/veter-core
/tmp/veter-core sum.vtr
```

The [Core 1.0 source](downloads/veter_core_1_0.cpp) implements a subset of the [language specification](VETER_LANGUAGE_SPECIFICATION.md). See the [reference](https://theveter.in/reference.html) and [examples](https://theveter.in/showcase.html) for more.

## Verify changes

Run the compiler and package checks from the repository root with Python 3 and a C++20 build of g++.

```bash
python tests/test_core_1_0.py
python tests/test_package_validator.py
```

The [test guide](tests/README.md) describes coverage. For website changes, follow the [contribution guide](.github/CONTRIBUTING.md) to check keyboard navigation, mobile layouts and draft transfer.

## More from VETER

[Studio](https://theveter.in/studio.html) · [Games](https://theveter.in/play.html) · [Social](https://theveter.in/social.html) · [Downloads](https://theveter.in/downloads.html) · [Documentation](https://theveter.in/docs.html) · [Roadmap](https://theveter.in/roadmap.html) · [Community](https://theveter.in/community.html)

Created by [Harshith Reddy](https://github.com/harshith934764-dev) · [Contact](https://theveter.in/contact.html)

© 2026 Veter Project. All rights reserved.
