"use client";

import { useState, useCallback } from "react";
import { useDropzone, type FileRejection } from "react-dropzone";
import { toast } from "sonner";
import { Loader2, Camera, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { UserAvatar } from "./UserAvatar";
import { useUploadThing } from "@/lib/uploadthing-client"; // ✅ Client helpers (Correct)
import { api } from "@/trpc/react";
import { cn } from "@/utils/cn";

interface AvatarUploadProps {
  currentAvatarUrl?: string | null;
  displayName?:      string | null;
  className?:        string;
}

export function AvatarUpload({
  currentAvatarUrl,
  displayName,
  className,
}: AvatarUploadProps) {
  const utils = api.useUtils();

  const [preview, setPreview]     = useState<string | null>(null);
  const [progress, setProgress]   = useState(0);
  const [isUploading, setUploading] = useState(false);

  const { startUpload } = useUploadThing("avatarUploader", {
    onUploadProgress: (p) => setProgress(p),
    onClientUploadComplete: async () => {
      setUploading(false);
      setProgress(0);
      toast.success("Avatar updated.");
      // Invalidate profile so Navbar + settings page refetch
      await utils.user.getMyProfile.invalidate();
    },
    onUploadError: (err) => {
      setUploading(false);
      setProgress(0);
      setPreview(null);
      toast.error(err.message ?? "Upload failed. Try again.");
    },
  });

  const handleFile = useCallback(
    async (file: File) => {
      // Show preview immediately
      const reader = new FileReader();
      reader.onloadend = () => setPreview(reader.result as string);
      reader.readAsDataURL(file);

      setUploading(true);
      await startUpload([file]);
    },
    [startUpload],
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept:    { "image/*": [".jpg", ".jpeg", ".png", ".webp"] },
    maxSize:   4 * 1024 * 1024, // 4 MB — matches server limit
    maxFiles:  1,
    disabled:  isUploading,
    onDropAccepted: ([file]) => { if (file) void handleFile(file); },
    onDropRejected: ([rejection]: FileRejection[]) => {
      const reason = rejection?.errors[0];
      if (reason?.code === "file-too-large") {
        toast.error("Image must be under 4 MB.");
      } else if (reason?.code === "file-invalid-type") {
        toast.error("Only JPG, PNG, and WebP images are supported.");
      } else {
        toast.error("Couldn't upload that file.");
      }
    },
  });

  const displayUrl = preview ?? currentAvatarUrl;

  return (
    <div className={cn("flex flex-col items-center gap-4", className)}>
      {/* Avatar + upload overlay */}
      <div
        {...getRootProps()}
        className={cn(
          "group relative cursor-pointer rounded-full outline-none",
          isDragActive && "ring-2 ring-[var(--green-400)] ring-offset-2 ring-offset-[var(--surface-1)]",
          isUploading && "cursor-not-allowed",
        )}
        aria-label="Upload avatar — click or drag an image"
        role="button"
        tabIndex={0}
      >
        <input {...getInputProps()} aria-label="Avatar file input" />

        <UserAvatar
          name={displayName}
          avatarUrl={displayUrl}
          size="xl"
          className="ring-2 ring-[var(--surface-5)] transition-opacity group-hover:opacity-80"
        />

        {/* Camera overlay */}
        {!isUploading && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center rounded-full bg-black/40 opacity-0 transition-opacity group-hover:opacity-100">
            <Camera className="h-6 w-6 text-white" aria-hidden="true" />
          </div>
        )}

        {/* Uploading spinner */}
        {isUploading && (
          <div className="absolute inset-0 flex items-center justify-center rounded-full bg-black/50">
            <Loader2 className="h-6 w-6 animate-spin text-white" aria-hidden="true" />
          </div>
        )}
      </div>

      {/* Progress bar */}
      {isUploading && (
        <div className="w-full max-w-[160px] space-y-1">
          <Progress
            value={progress}
            className="h-1.5 bg-[var(--surface-4)]"
          />
          <p className="text-center text-xs text-[var(--text-tertiary)]">
            Uploading… {progress}%
          </p>
        </div>
      )}

      {/* Helper text */}
      {!isUploading && (
        <p className="text-center text-xs text-[var(--text-tertiary)]">
          {isDragActive
            ? "Drop to upload"
            : "Click or drag to change · JPG, PNG, WebP · max 4 MB"}
        </p>
      )}

      {/* Remove avatar */}
      {displayUrl && !isUploading && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => {
            setPreview(null);
            // TODO: call api.user.updateProfile with avatarUrl: null when needed
          }}
          className="gap-1.5 text-xs text-[var(--text-tertiary)] hover:text-[var(--color-danger)]"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Remove photo
        </Button>
      )}
    </div>
  );
}