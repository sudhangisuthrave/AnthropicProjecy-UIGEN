# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Install package in development mode
uv pip install -e .

# Start the MCP server
uv run main.py

# Run all tests
uv run pytest

# Run a single test
uv run pytest tests/test_document.py::TestBinaryDocumentToMarkdown::test_binary_document_to_markdown_with_docx
```

## Architecture

This project is an MCP server that exposes document-processing tools to AI assistants via the [FastMCP](https://github.com/jlowin/fastmcp) framework.

**Entry point** — `main.py` creates the `FastMCP` server instance and registers tools with `mcp.tool()(fn)`. Every new tool must be imported and registered here.

**Tool modules** — `tools/` contains the actual implementations. Each tool is a standalone Python function with `pydantic.Field`-annotated parameters and a structured docstring. The function signature alone is what MCP exposes to the client.

**Document conversion** — `tools/document.py` uses `markitdown` to convert binary document data (DOCX, PDF) to markdown. The pattern is: receive raw `bytes` + a file extension string, wrap in a `BytesIO`, pass a `StreamInfo` with the extension, and return `result.text_content`.

## Defining MCP Tools

Tools are plain Python functions registered in `main.py`. The docstring and `Field` descriptions are the interface contract — they are what the AI assistant sees.

### Structure

```python
from pydantic import Field

def my_tool(
    param1: str = Field(description="Detailed description of this parameter"),
    param2: int = Field(description="What this parameter controls"),
) -> ReturnType:
    """One-line summary.

    Detailed explanation of what the tool does.

    When to use:
    - Situation A
    - Situation B

    When NOT to use:
    - Situation C

    Examples:
    >>> my_tool("foo", 42)
    "expected output"
    """
    # implementation
```

### Registration

After defining the function in `tools/`, import it in `main.py` and register it:

```python
from tools.my_module import my_tool
mcp.tool()(my_tool)
```

### Test fixtures

Tests in `tests/` use real binary fixtures from `tests/fixtures/`. When adding a new tool that operates on files, add corresponding fixture files there and test with actual binary data rather than mocks.
