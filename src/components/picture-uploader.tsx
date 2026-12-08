"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type ChangeEvent, type ReactNode } from "react";
import { Camera } from "lucide-react";
import { removeLeaguePicture, updateLeaguePicture } from "@/actions/leagues";
import { removeProfilePicture, updateProfilePicture } from "@/actions/profile";
import type { ActionResult } from "@/actions/shared";
import { FormMessage } from "./ui";

const SIZE = 384;

/**
 * Crops the chosen photo to a centred square and shrinks it in the browser,
 * so uploads stay small no matter what the camera produced.
 */
async function toSquareJpeg(file: File): Promise<File> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const side = Math.min(bitmap.width, bitmap.height);
  const canvas = document.createElement("canvas");
  canvas.width = SIZE;
  canvas.height = SIZE;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is not available");
  context.imageSmoothingQuality = "high";
  context.drawImage(
    bitmap,
    (bitmap.width - side) / 2,
    (bitmap.height - side) / 2,
    side,
    side,
    0,
    0,
    SIZE,
    SIZE,
  );
  bitmap.close();
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", 0.86),
  );
  if (!blob) throw new Error("Could not prepare the picture");
  return new File([blob], "picture.jpg", { type: "image/jpeg" });
}

function PictureUploader({
  preview,
  hasPicture,
  title,
  hint,
  inputLabel,
  upload,
  remove,
}: {
  preview: ReactNode;
  hasPicture: boolean;
  title: string;
  hint: string;
  inputLabel: string;
  upload: (picture: File) => Promise<ActionResult>;
  remove: () => Promise<ActionResult>;
}) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function run(task: () => Promise<ActionResult>) {
    setBusy(true);
    setError("");
    try {
      const result = await task();
      if (result.ok) router.refresh();
      else setError(result.error);
    } catch {
      setError("That picture could not be read. Try a JPEG or PNG.");
    } finally {
      setBusy(false);
    }
  }

  function onChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) void run(async () => upload(await toSquareJpeg(file)));
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => input.current?.click()}
          disabled={busy}
          aria-label={inputLabel}
          className="group relative shrink-0 rounded-2xl transition-transform active:scale-95 disabled:opacity-60"
        >
          {preview}
          <span className="absolute -bottom-1 -right-1 flex size-7 items-center justify-center rounded-full border border-line-strong bg-raised text-muted transition-colors group-hover:text-gold">
            <Camera className="size-3.5" aria-hidden />
          </span>
        </button>
        <div className="min-w-0">
          <p className="font-medium">{title}</p>
          <p className="text-[13px] leading-snug text-muted">{busy ? "Working…" : hint}</p>
          <div className="mt-1.5 flex gap-4 text-sm">
            <button
              type="button"
              onClick={() => input.current?.click()}
              disabled={busy}
              className="font-medium text-gold hover:text-gold-bright disabled:opacity-60"
            >
              {hasPicture ? "Change picture" : "Add a picture"}
            </button>
            {hasPicture ? (
              <button
                type="button"
                onClick={() => void run(remove)}
                disabled={busy}
                className="text-muted hover:text-text disabled:opacity-60"
              >
                Remove
              </button>
            ) : null}
          </div>
        </div>
      </div>
      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={onChange}
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        data-picture-input
      />
      <FormMessage>{error}</FormMessage>
    </div>
  );
}

export function ProfilePictureForm({
  preview,
  hasPicture,
}: {
  preview: ReactNode;
  hasPicture: boolean;
}) {
  return (
    <PictureUploader
      preview={preview}
      hasPicture={hasPicture}
      title="Profile picture"
      hint="Shown next to your name on every leaderboard."
      inputLabel="Change profile picture"
      upload={(picture) => {
        const data = new FormData();
        data.set("picture", picture);
        return updateProfilePicture(data);
      }}
      remove={removeProfilePicture}
    />
  );
}

export function LeaguePictureForm({
  leagueId,
  preview,
  hasPicture,
}: {
  leagueId: string;
  preview: ReactNode;
  hasPicture: boolean;
}) {
  return (
    <PictureUploader
      preview={preview}
      hasPicture={hasPicture}
      title="League picture"
      hint="A photo of the table, the trophy, or the usual suspects."
      inputLabel="Change league picture"
      upload={(picture) => {
        const data = new FormData();
        data.set("leagueId", leagueId);
        data.set("picture", picture);
        return updateLeaguePicture(data);
      }}
      remove={() => removeLeaguePicture(leagueId)}
    />
  );
}
