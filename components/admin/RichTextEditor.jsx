"use client";
import { useEffect, useId, useRef } from "react";
import "summernote/dist/summernote-lite.css";
import { toast } from "./toast";

/** Toolbar limited to what the storefront keeps after sanitizing. */
const baseToolbar = [
  ["style", ["style"]],
  ["font", ["bold", "italic", "underline", "strikethrough", "clear"]],
  ["para", ["ul", "ol", "paragraph"]],
  ["insert", ["link", "table", "hr"]],
  ["history", ["undo", "redo"]],
];

const blogToolbar = [
  ["style", ["style"]],
  ["font", ["bold", "italic", "underline", "strikethrough", "clear"]],
  ["para", ["ul", "ol", "paragraph"]],
  ["insert", ["link", "picture", "table", "hr"]],
  ["history", ["undo", "redo"]],
];

/**
 * Summernote (lite build, no Bootstrap) bound to a form value. jQuery and Summernote load only in
 * the browser. The HTML it produces is sanitized again on the server before it is stored.
 */
export default function RichTextEditor({ label, value, onChange, error, hint, disabled, placeholder, imageUploader }) {
  const host = useRef(null);
  const editor = useRef(null);
  const latest = useRef(onChange);
  const latestImageUploader = useRef(imageUploader);
  const labelId = useId();
  const errorId = useId();

  useEffect(() => {
    latest.current = onChange;
  }, [onChange]);

  useEffect(() => {
    latestImageUploader.current = imageUploader;
  }, [imageUploader]);

  useEffect(() => {
    let alive = true;
    let $node;
    (async () => {
      const { default: $ } = await import("jquery");
      window.jQuery = window.$ = $;
      await import("summernote/dist/summernote-lite.js");
      if (!alive || !host.current) return;
      $node = $(host.current);
      $node.summernote({
        height: 260,
        placeholder,
        toolbar: imageUploader ? blogToolbar : baseToolbar,
        styleTags: ["p", "h3", "h4", "blockquote"],
        disableDragAndDrop: true,
        dialogsInBody: true,
        callbacks: {
          onChange: (html) => latest.current(html),
          onImageUpload: async (files) => {
            const upload = latestImageUploader.current;
            if (!upload) return;
            for (const file of files) {
              try {
                const url = await upload(file);
                $node.summernote("insertImage", url, (image) => image.attr("alt", file.name.replace(/\.[^.]+$/, "")));
              } catch (uploadError) {
                toast.error(uploadError instanceof Error ? uploadError.message : "The image could not be uploaded.");
              }
            }
          },
        },
      });
      $node.summernote("code", value || "");
      const editable = $node.next(".note-editor").find(".note-editable");
      editable.attr({ "aria-labelledby": labelId, role: "textbox", "aria-multiline": "true" });
      editor.current = $node;
    })();
    return () => {
      alive = false;
      editor.current = null;
      if ($node?.data("summernote")) $node.summernote("destroy");
    };
    // Initialise once; later value changes are synced below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const $node = editor.current;
    if ($node && $node.summernote("code") !== (value || "")) $node.summernote("code", value || "");
  }, [value]);

  useEffect(() => {
    editor.current?.summernote(disabled ? "disable" : "enable");
  }, [disabled]);

  useEffect(() => {
    const editable = editor.current?.next(".note-editor").find(".note-editable");
    editable?.attr({ "aria-invalid": error ? "true" : "false", "aria-describedby": error ? errorId : null });
  }, [error, errorId]);

  return (
    <div className="ops-wide ops-rich">
      <span className="ops-rich-label" id={labelId}>
        {label}
      </span>
      <textarea ref={host} defaultValue={value || ""} hidden aria-hidden="true" tabIndex={-1} />
      {hint && <small>{hint}</small>}
      {error && (
        <small className="ops-error" id={errorId}>
          {error.join(" · ")}
        </small>
      )}
    </div>
  );
}
