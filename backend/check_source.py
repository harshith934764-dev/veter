"""Bounded static checks. Input is JSON on stdin. No generated code is run."""
import json
import sys
import warnings


def reject_constant(value):
    raise ValueError("Invalid JSON constant")


def check(items):
    errors = []
    for name, language, source in items:
        try:
            if language == "python":
                compile(source, "<generated>", "exec", dont_inherit=True)
            else:
                json.loads(source, parse_constant=reject_constant)
        except (SyntaxError, ValueError, RecursionError, OverflowError) as exc:
            line = getattr(exc, "lineno", None) or 1
            errors.append(f"{name} line {line} - {getattr(exc, 'msg', 'Invalid source')[:120]}")
    return errors


if __name__ == "__main__":
    if sys.platform.startswith("linux"):
        import resource
        resource.setrlimit(resource.RLIMIT_CPU, (2, 2))
        resource.setrlimit(resource.RLIMIT_AS, (128 << 20, 128 << 20))
    warnings.simplefilter("ignore")
    print(json.dumps(check(json.load(sys.stdin))))
