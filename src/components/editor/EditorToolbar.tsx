"use client";

import { useCallback } from "react";
import type { Editor } from "@tiptap/react";
import {
  Bold, Italic, Strikethrough, Code,
  Heading1, Heading2, Heading3,
  List, ListOrdered, Quote, Minus,
  Link, ImageIcon, Undo, Redo,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ToolButton {
  type: "button";
  icon: LucideIcon;
  action: () => void;
  active: boolean;
  label: string;
}

interface ToolDivider {
  type: "divider";
}

type ToolItem = ToolButton | ToolDivider;

interface EditorToolbarProps {
  editor: Editor;
}

export function EditorToolbar({ editor }: EditorToolbarProps) {
  const addImage = useCallback(() => {
    const url = window.prompt("Enter image URL:");
    if (url) (editor.chain().focus() as any).setImage({ src: url }).run();
  }, [editor]);

  const addLink = useCallback(() => {
    const url = window.prompt("Enter link URL:");
    if (url) (editor.chain().focus() as any).setLink({ href: url }).run();
    else (editor.chain().focus() as any).unsetLink().run();
  }, [editor]);

  const tools: ToolItem[] = [
    { type: "button", icon: Bold, action: () => editor.chain().focus().toggleBold().run(), active: editor.isActive("bold"), label: "Bold" },
    { type: "button", icon: Italic, action: () => editor.chain().focus().toggleItalic().run(), active: editor.isActive("italic"), label: "Italic" },
    { type: "button", icon: Strikethrough, action: () => editor.chain().focus().toggleStrike().run(), active: editor.isActive("strike"), label: "Strike" },
    { type: "button", icon: Code, action: () => editor.chain().focus().toggleCode().run(), active: editor.isActive("code"), label: "Code" },
    { type: "divider" },
    { type: "button", icon: Heading1, action: () => editor.chain().focus().toggleHeading({ level: 1 }).run(), active: editor.isActive("heading", { level: 1 }), label: "H1" },
    { type: "button", icon: Heading2, action: () => editor.chain().focus().toggleHeading({ level: 2 }).run(), active: editor.isActive("heading", { level: 2 }), label: "H2" },
    { type: "button", icon: Heading3, action: () => editor.chain().focus().toggleHeading({ level: 3 }).run(), active: editor.isActive("heading", { level: 3 }), label: "H3" },
    { type: "divider" },
    { type: "button", icon: List, action: () => editor.chain().focus().toggleBulletList().run(), active: editor.isActive("bulletList"), label: "Bullet list" },
    { type: "button", icon: ListOrdered, action: () => editor.chain().focus().toggleOrderedList().run(), active: editor.isActive("orderedList"), label: "Ordered list" },
    { type: "button", icon: Quote, action: () => editor.chain().focus().toggleBlockquote().run(), active: editor.isActive("blockquote"), label: "Quote" },
    { type: "button", icon: Minus, action: () => editor.chain().focus().setHorizontalRule().run(), active: false, label: "Divider" },
    { type: "divider" },
    { type: "button", icon: Link, action: addLink, active: editor.isActive("link"), label: "Link" },
    { type: "button", icon: ImageIcon, action: addImage, active: false, label: "Image" },
    { type: "divider" },
    { type: "button", icon: Undo, action: () => editor.chain().focus().undo().run(), active: false, label: "Undo" },
    { type: "button", icon: Redo, action: () => editor.chain().focus().redo().run(), active: false, label: "Redo" },
  ];

  return (
    <div className="flex flex-wrap items-center gap-0.5 px-2 py-1.5 border-b border-rule bg-muted/30">
      {tools.map((tool, i) => {
        if (tool.type === "divider") {
          return <div key={`d-${i}`} className="w-px h-6 bg-border mx-1" />;
        }
        const Icon = tool.icon;
        return (
          <Button
            key={tool.label}
            type="button"
            variant="ghost"
            size="icon"
            className={cn("h-8 w-8", tool.active && "bg-muted text-foreground")}
            onClick={tool.action}
            aria-label={tool.label}
            title={tool.label}
          >
            <Icon className="h-4 w-4" />
          </Button>
        );
      })}
    </div>
  );
}
