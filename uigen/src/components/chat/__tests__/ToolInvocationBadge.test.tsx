import { describe, it, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { ToolInvocationBadge, getToolLabel } from "../ToolInvocationBadge";

afterEach(() => {
  cleanup();
});

describe("getToolLabel", () => {
  describe("str_replace_editor — create", () => {
    it("returns 'Creating {file}' while loading", () => {
      expect(getToolLabel("str_replace_editor", { command: "create", path: "/components/Card.tsx" }, false))
        .toBe("Creating Card.tsx");
    });
    it("returns 'Created {file}' when done", () => {
      expect(getToolLabel("str_replace_editor", { command: "create", path: "/components/Card.tsx" }, true))
        .toBe("Created Card.tsx");
    });
  });

  describe("str_replace_editor — str_replace", () => {
    it("returns 'Editing {file}' while loading", () => {
      expect(getToolLabel("str_replace_editor", { command: "str_replace", path: "/src/App.tsx" }, false))
        .toBe("Editing App.tsx");
    });
    it("returns 'Edited {file}' when done", () => {
      expect(getToolLabel("str_replace_editor", { command: "str_replace", path: "/src/App.tsx" }, true))
        .toBe("Edited App.tsx");
    });
  });

  describe("str_replace_editor — insert", () => {
    it("returns 'Editing {file}' while loading", () => {
      expect(getToolLabel("str_replace_editor", { command: "insert", path: "/index.ts" }, false))
        .toBe("Editing index.ts");
    });
    it("returns 'Edited {file}' when done", () => {
      expect(getToolLabel("str_replace_editor", { command: "insert", path: "/index.ts" }, true))
        .toBe("Edited index.ts");
    });
  });

  describe("str_replace_editor — view", () => {
    it("returns 'Reading {file}' while loading", () => {
      expect(getToolLabel("str_replace_editor", { command: "view", path: "/utils/helpers.ts" }, false))
        .toBe("Reading helpers.ts");
    });
    it("returns 'Read {file}' when done", () => {
      expect(getToolLabel("str_replace_editor", { command: "view", path: "/utils/helpers.ts" }, true))
        .toBe("Read helpers.ts");
    });
  });

  describe("str_replace_editor — undo_edit", () => {
    it("returns 'Undoing edit to {file}' while loading", () => {
      expect(getToolLabel("str_replace_editor", { command: "undo_edit", path: "/a/b/c.ts" }, false))
        .toBe("Undoing edit to c.ts");
    });
    it("returns 'Undid edit to {file}' when done", () => {
      expect(getToolLabel("str_replace_editor", { command: "undo_edit", path: "/a/b/c.ts" }, true))
        .toBe("Undid edit to c.ts");
    });
  });

  describe("file_manager — rename", () => {
    it("returns 'Renaming {file} to {newFile}' while loading", () => {
      expect(getToolLabel("file_manager", { command: "rename", path: "/old/Foo.tsx", new_path: "/new/Bar.tsx" }, false))
        .toBe("Renaming Foo.tsx to Bar.tsx");
    });
    it("returns 'Renamed {file} to {newFile}' when done", () => {
      expect(getToolLabel("file_manager", { command: "rename", path: "/old/Foo.tsx", new_path: "/new/Bar.tsx" }, true))
        .toBe("Renamed Foo.tsx to Bar.tsx");
    });
  });

  describe("file_manager — delete", () => {
    it("returns 'Deleting {file}' while loading", () => {
      expect(getToolLabel("file_manager", { command: "delete", path: "/components/Old.tsx" }, false))
        .toBe("Deleting Old.tsx");
    });
    it("returns 'Deleted {file}' when done", () => {
      expect(getToolLabel("file_manager", { command: "delete", path: "/components/Old.tsx" }, true))
        .toBe("Deleted Old.tsx");
    });
  });

  describe("fallbacks", () => {
    it("falls back to toolName for unknown tools", () => {
      expect(getToolLabel("web_search", { query: "hello" }, false)).toBe("web_search");
    });
    it("falls back to toolName for unknown tools when done", () => {
      expect(getToolLabel("web_search", { query: "hello" }, true)).toBe("web_search");
    });
    it("falls back to toolName when str_replace_editor has no command", () => {
      expect(getToolLabel("str_replace_editor", { path: "/a.ts" }, false)).toBe("str_replace_editor");
    });
    it("falls back to toolName when file_manager has no command", () => {
      expect(getToolLabel("file_manager", { path: "/a.ts" }, false)).toBe("file_manager");
    });
  });

  describe("edge cases", () => {
    it("uses 'file' when path is missing", () => {
      expect(getToolLabel("str_replace_editor", { command: "create" }, false)).toBe("Creating file");
    });
    it("uses 'file' when path is undefined for file_manager delete", () => {
      expect(getToolLabel("file_manager", { command: "delete" }, true)).toBe("Deleted file");
    });
    it("uses 'file' for new_path when new_path is missing in rename", () => {
      expect(getToolLabel("file_manager", { command: "rename", path: "/a/Foo.tsx" }, false))
        .toBe("Renaming Foo.tsx to file");
    });
    it("handles path with trailing slash", () => {
      expect(getToolLabel("str_replace_editor", { command: "view", path: "/components/Card.tsx/" }, false))
        .toBe("Reading Card.tsx");
    });
    it("uses 'file' when path is not a string", () => {
      expect(getToolLabel("str_replace_editor", { command: "create", path: 42 }, false))
        .toBe("Creating file");
    });
    it("returns only the basename from a deeply nested path", () => {
      expect(getToolLabel("str_replace_editor", { command: "str_replace", path: "/a/b/c/d/e/Deep.tsx" }, true))
        .toBe("Edited Deep.tsx");
    });
  });
});

describe("ToolInvocationBadge", () => {
  it("shows spinner when state is 'call'", () => {
    const { container } = render(
      <ToolInvocationBadge
        toolInvocation={{
          toolCallId: "1",
          toolName: "str_replace_editor",
          args: { command: "create", path: "/Card.tsx" },
          state: "call",
        }}
      />
    );
    const svg = container.querySelector("svg");
    expect(svg?.getAttribute("class")).toContain("animate-spin");
  });

  it("shows spinner when state is 'partial-call'", () => {
    const { container } = render(
      <ToolInvocationBadge
        toolInvocation={{
          toolCallId: "2",
          toolName: "str_replace_editor",
          args: { command: "view", path: "/App.tsx" },
          state: "partial-call",
        }}
      />
    );
    const svg = container.querySelector("svg");
    expect(svg?.getAttribute("class")).toContain("animate-spin");
  });

  it("shows spinner when state is 'result' but result is null", () => {
    const { container } = render(
      <ToolInvocationBadge
        toolInvocation={{
          toolCallId: "3",
          toolName: "str_replace_editor",
          args: { command: "create", path: "/Card.tsx" },
          state: "result",
          result: null,
        }}
      />
    );
    const svg = container.querySelector("svg");
    expect(svg?.getAttribute("class")).toContain("animate-spin");
  });

  it("shows green dot when state is 'result' and result is non-null", () => {
    const { container } = render(
      <ToolInvocationBadge
        toolInvocation={{
          toolCallId: "4",
          toolName: "str_replace_editor",
          args: { command: "create", path: "/Card.tsx" },
          state: "result",
          result: "ok",
        }}
      />
    );
    expect(container.querySelector(".bg-emerald-500")).not.toBeNull();
    expect(container.querySelector("svg")).toBeNull();
  });

  it("renders the correct loading label", () => {
    render(
      <ToolInvocationBadge
        toolInvocation={{
          toolCallId: "5",
          toolName: "str_replace_editor",
          args: { command: "create", path: "/components/Button.tsx" },
          state: "call",
        }}
      />
    );
    expect(screen.getByText("Creating Button.tsx")).toBeDefined();
  });

  it("renders the correct done label", () => {
    render(
      <ToolInvocationBadge
        toolInvocation={{
          toolCallId: "6",
          toolName: "str_replace_editor",
          args: { command: "str_replace", path: "/components/Button.tsx" },
          state: "result",
          result: { success: true },
        }}
      />
    );
    expect(screen.getByText("Edited Button.tsx")).toBeDefined();
  });

  it("renders fallback toolName for unknown tool", () => {
    render(
      <ToolInvocationBadge
        toolInvocation={{
          toolCallId: "7",
          toolName: "custom_tool",
          args: {},
          state: "call",
        }}
      />
    );
    expect(screen.getByText("custom_tool")).toBeDefined();
  });

  it("has correct wrapper CSS classes", () => {
    const { container } = render(
      <ToolInvocationBadge
        toolInvocation={{
          toolCallId: "8",
          toolName: "file_manager",
          args: { command: "delete", path: "/Old.tsx" },
          state: "call",
        }}
      />
    );
    const wrapper = container.firstChild as HTMLElement;
    expect(wrapper.className).toContain("inline-flex");
    expect(wrapper.className).toContain("items-center");
    expect(wrapper.className).toContain("bg-neutral-50");
    expect(wrapper.className).toContain("rounded-lg");
    expect(wrapper.className).toContain("font-mono");
    expect(wrapper.className).toContain("border-neutral-200");
  });

  it("renders file_manager rename with both basenames when done", () => {
    render(
      <ToolInvocationBadge
        toolInvocation={{
          toolCallId: "9",
          toolName: "file_manager",
          args: { command: "rename", path: "/old/Foo.tsx", new_path: "/new/Bar.tsx" },
          state: "result",
          result: { success: true },
        }}
      />
    );
    expect(screen.getByText("Renamed Foo.tsx to Bar.tsx")).toBeDefined();
  });
});
