"""Compatibility launcher for the safe DOCX vocabulary importer.

The original parser wrote a replacement manifest, which could remove the
existing vocabulary datasets. Use the shared PowerShell importer instead.
"""

from pathlib import Path
import os
import subprocess
import sys


if os.name != "nt":
    print(
        "This compatibility launcher requires Windows PowerShell. "
        "Run scripts/import-study-guide-vocab.ps1 directly.",
        file=sys.stderr,
    )
    raise SystemExit(2)

importer = Path(__file__).with_name("import-study-guide-vocab.ps1")
result = subprocess.run(
    ["powershell", "-NoProfile", "-ExecutionPolicy", "Bypass", "-File", str(importer)],
    check=False,
)
raise SystemExit(result.returncode)
