import { Loader2 } from "lucide-react";

interface ToolInvocationBadgeProps {
  toolInvocation: {
    toolCallId: string;
    toolName: string;
    args: Record<string, unknown>;
    state: "partial-call" | "call" | "result";
    result?: unknown;
  };
}

export function getToolLabel(
  toolName: string,
  args: Record<string, unknown>,
  isDone: boolean
): string {
  function basename(filePath: string): string {
    return filePath.split("/").filter(Boolean).pop() ?? filePath;
  }

  const rawPath = typeof args.path === "string" ? args.path : undefined;
  const file = rawPath ? basename(rawPath) : "file";

  if (toolName === "str_replace_editor") {
    switch (args.command) {
      case "create":
        return isDone ? `Created ${file}` : `Creating ${file}`;
      case "str_replace":
      case "insert":
        return isDone ? `Edited ${file}` : `Editing ${file}`;
      case "view":
        return isDone ? `Read ${file}` : `Reading ${file}`;
      case "undo_edit":
        return isDone ? `Undid edit to ${file}` : `Undoing edit to ${file}`;
    }
  }

  if (toolName === "file_manager") {
    const rawNewPath = typeof args.new_path === "string" ? args.new_path : undefined;
    const newFile = rawNewPath ? basename(rawNewPath) : "file";
    switch (args.command) {
      case "rename":
        return isDone ? `Renamed ${file} to ${newFile}` : `Renaming ${file} to ${newFile}`;
      case "delete":
        return isDone ? `Deleted ${file}` : `Deleting ${file}`;
    }
  }

  return toolName;
}

export function ToolInvocationBadge({ toolInvocation }: ToolInvocationBadgeProps) {
  const { toolName, args, state, result } = toolInvocation;
  const isDone = state === "result" && result != null;
  const label = getToolLabel(toolName, args, isDone);

  return (
    <div className="inline-flex items-center gap-2 mt-2 px-3 py-1.5 bg-neutral-50 rounded-lg text-xs font-mono border border-neutral-200">
      {isDone ? (
        <>
          <div className="w-2 h-2 rounded-full bg-emerald-500" />
          <span className="text-neutral-700">{label}</span>
        </>
      ) : (
        <>
          <Loader2 className="w-3 h-3 animate-spin text-blue-600" />
          <span className="text-neutral-700">{label}</span>
        </>
      )}
    </div>
  );
}
