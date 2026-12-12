import asyncio
import unittest
from unittest.mock import AsyncMock, Mock

from backend.main import inspect_code, review_code


BAD = "FILE: app.py\n```python\ndef add(a,b)\n    return a+b\n```\nFILE: data.json\n```json\n{\"bad\":}\n```"
GOOD = BAD.replace("a,b)", "a,b):").replace('":}', '":1}')


class ReviewTests(unittest.IsolatedAsyncioTestCase):
    async def test_checks_do_not_run_source(self):
        self.assertEqual(len((await inspect_code(BAD))[2]), 2)
        self.assertEqual((await inspect_code("```python\nraise SystemExit(42)\n```"))[2], [])

    async def test_accept_only_complete_fixes(self):
        for candidate in [GOOD, GOOD.split("FILE: data")[0], BAD, "PASS", None]:
            with self.subTest(candidate=candidate):
                client = Mock()
                client.post = AsyncMock()
                if candidate is None:
                    client.post.side_effect = asyncio.TimeoutError()
                else:
                    client.post.return_value = Mock(json=lambda: {"choices": [{"message": {"content": candidate}}]})
                result = await review_code(client, True, "test", [], BAD, False)
                self.assertIn(GOOD if candidate == GOOD else BAD, result)
                self.assertIn("line 1", client.post.call_args.kwargs["json"]["messages"][0]["content"])
