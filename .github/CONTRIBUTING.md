# Contributing to VETER

For a bug, open an issue with the smallest example that reproduces it. Check existing issues first. For a language proposal, include a short .vtr example and the expected output.

## Website changes

Follow the [local setup](../README.md#run-the-website-locally), then check the exported site.

- At phone and desktop widths, open **More** and use Escape to close it.
- Press Ctrl+K or Command+K, search for “Games” and open the result.
- Choose **Learn SQL**, edit the draft and open **Build an app**. Check that the edited draft appears in the workspace. No model request is needed.
- Check light and dark appearances. For visual changes include a screenshot with any personal details removed.

## Compiler or package changes

Add a regression case to the relevant file in [tests](../tests/). Run both Python test scripts from the [README](../README.md#verify-changes). Include the failing input, expected output and test results in your pull request.

## Before submitting

Keep each pull request focused on one change. Exclude credentials, private chats, generated builds and local dependency folders. Describe what you tested and mention any checks you could not run.
