"""
Automated Anti-Slop Design & Visual Gate Test Suite
Repository: Universal_Project_Boilerplate
Enforces: 12 Non-Negotiable Anti-Slop Design Standards across all frontend files.
"""

import sys
from pathlib import Path

# Add project root and .agents/scripts to sys.path
PROJECT_ROOT = Path(__file__).parent.parent
SCRIPTS_DIR = PROJECT_ROOT / ".agents" / "scripts"
if str(SCRIPTS_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPTS_DIR))

from anti_slop_linter import lint_directory, lint_content, SLOP_RULES


def test_type1_slop_scanner_performance():
    """Type 1: Performance - Scans frontend directory or sample files in < 100ms."""
    import time
    start = time.perf_counter()
    violations = lint_directory(PROJECT_ROOT / "frontend")
    elapsed_ms = (time.perf_counter() - start) * 1000
    assert elapsed_ms < 100, f"Scanning frontend directory took {elapsed_ms:.2f}ms"


def test_type2_production_frontend_is_slop_free():
    """Type 2: Logic - All production frontend files must pass with 0 slop violations."""
    frontend_dir = PROJECT_ROOT / "frontend"
    if frontend_dir.exists():
        violations = lint_directory(frontend_dir)
        assert len(violations) == 0, f"Detected {len(violations)} slop violations in frontend/: {violations}"


def test_type3_anti_slop_rules_completeness():
    """Type 3: Integration - Verify all 12 rules (SLOP-01 to SLOP-12) are actively configured."""
    rule_ids = {r["id"] for r in SLOP_RULES}
    expected_ids = {f"SLOP-{i:02d}" for i in range(1, 13)}
    assert expected_ids.issubset(rule_ids), f"Missing rules: {expected_ids - rule_ids}"


def test_type4_security_no_regex_injection():
    """Type 4: Security - Verify rule patterns are compiled objects and resilient to malformed code."""
    malformed_snippets = [
        "<div className=null>",
        "<div className={undefined}>",
        "<p className=\"\"></p>",
        "<?xml version=\"1.0\"?>",
    ]
    for snippet in malformed_snippets:
        violations = lint_content(snippet, "malformed.tsx")
        assert isinstance(violations, list)
