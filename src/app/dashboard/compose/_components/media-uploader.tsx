"use client";

import { useCallback, useRef, useState, type Dispatch, type SetStateAction } from "react";
import { useUploadMedia, type UploadedMedia, isValidMediaType } from "@/hooks";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Upload, X, Image as ImageIcon, Video, Loader2 } from "lucide-react";

interface MediaUploaderProps {
  media: UploadedMedia[];
  onMediaChange: Dispatch<SetStateAction<UploadedMedia[]>>;
  isUploading: boolean;
  onUploadingChange: (isUploading: boolean) => void;
  maxFiles?: number;
}

export function MediaUploader({
  media,
  onMediaChange,
  isUploading,
  onUploadingChange,
  maxFiles = 10,
}: MediaUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const uploadMutation = useUploadMedia();
  const batchInProgress = useRef(false);

  const handleFiles = useCallback(
    async (files: FileList | File[]) => {
      if (batchInProgress.current || files.length === 0) return;
      const fileArray = Array.from(files);

      // Validate file count
      if (media.length + fileArray.length > maxFiles) {
        toast.error(`Maximum ${maxFiles} files allowed`);
        return;
      }

      // Validate file types
      const invalidFiles = fileArray.filter((f) => !isValidMediaType(f));
      if (invalidFiles.length > 0) {
        toast.error("Some files have invalid types");
        return;
      }

      batchInProgress.current = true;
      onUploadingChange(true);
      try {
        for (const file of fileArray) {
          try {
            const uploaded = await uploadMutation.mutateAsync(file);
            onMediaChange((current) => [...current, uploaded]);
          } catch {
            toast.error(`Failed to upload ${file.name}`);
          }
        }
      } finally {
        batchInProgress.current = false;
        onUploadingChange(false);
      }
    },
    [media.length, onMediaChange, onUploadingChange, maxFiles, uploadMutation]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      void handleFiles(e.dataTransfer.files);
    },
    [handleFiles]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files) {
        void handleFiles(e.target.files);
        e.target.value = "";
      }
    },
    [handleFiles]
  );

  const removeMedia = (index: number) => {
    onMediaChange((current) => current.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-4">
      {/* Upload area */}
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        className={`relative rounded-lg border-2 border-dashed p-6 text-center transition-colors ${
          isDragging
            ? "border-primary bg-primary/5"
            : "border-border hover:border-muted-foreground"
        }`}
      >
        <input
          type="file"
          aria-label="Upload media"
          accept="image/*,video/*"
          multiple
          onChange={handleInputChange}
          className="absolute inset-0 cursor-pointer opacity-0"
          disabled={isUploading}
        />
        <div className="flex flex-col items-center gap-2">
          {isUploading ? (
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          ) : (
            <Upload className="h-8 w-8 text-muted-foreground" />
          )}
          <p className="text-sm text-muted-foreground">
            {isUploading
              ? "Uploading..."
              : "Drop files here or click to upload"}
          </p>
          <p className="text-xs text-muted-foreground">
            Images (JPG, PNG, GIF, WebP) or Videos (MP4, MOV, WebM)
          </p>
        </div>
      </div>

      {/* Media preview */}
      {media.length > 0 && (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
          {media.map((item, index) => (
            <div
              key={index}
              className="group relative aspect-square overflow-hidden rounded-lg bg-muted"
            >
              {item.type === "video" ? (
                <video
                  src={item.url}
                  className="h-full w-full object-cover"
                />
              ) : (
                <img
                  src={item.url}
                  alt=""
                  className="h-full w-full object-cover"
                />
              )}
              <div className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">
                <Button
                  variant="destructive"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => removeMedia(index)}
                  aria-label={`Remove ${item.type === "video" ? "video" : "image"} ${index + 1}`}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
              <div className="absolute bottom-1 left-1">
                {item.type === "video" ? (
                  <Video className="h-4 w-4 text-white drop-shadow" />
                ) : (
                  <ImageIcon className="h-4 w-4 text-white drop-shadow" />
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Media count */}
      {media.length > 0 && (
        <p className="text-xs text-muted-foreground">
          {media.length} / {maxFiles} files
        </p>
      )}
    </div>
  );
}
