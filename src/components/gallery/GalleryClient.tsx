"use client";

import { useState } from "react";
import { UploadCloud, X } from "lucide-react";
import { Badge, Button, Card, EditorialImage, EmptyState, Input } from "@/components/ui";
import { weddingConfig } from "@/config/wedding.placeholders";
import type { PublicGalleryAlbum, PublicGalleryItem } from "@/lib/dal/types";
import {
  ALLOWED_IMAGE_MIME_TYPES,
  MAX_GUEST_UPLOAD_BYTES,
} from "@/lib/security/files";

interface LightboxPhoto {
  src: string;
  alt: string;
  caption?: string | null;
}

const PORTRAITS_SLUG = "couple-portraits";

export function GalleryClient({
  configured,
  uploadsEnabled,
  albums,
  initialItems,
}: {
  configured: boolean;
  uploadsEnabled: boolean;
  albums: PublicGalleryAlbum[];
  initialItems: PublicGalleryItem[];
}) {
  const [activeSlug, setActiveSlug] = useState<string>("all");
  const [selectedPhoto, setSelectedPhoto] = useState<LightboxPhoto | null>(null);
  const [uploadOpen, setUploadOpen] = useState(false);

  const [albumSlug, setAlbumSlug] = useState(albums[0]?.slug ?? "");
  const [uploaderName, setUploaderName] = useState("");
  const [caption, setCaption] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [notice, setNotice] = useState<{ tone: "ok" | "err"; text: string } | null>(null);

  const couplePortraits = weddingConfig.media.galleryPortraits;
  const showPortraits = activeSlug === "all" || activeSlug === PORTRAITS_SLUG;
  const showGuestGrid = activeSlug !== PORTRAITS_SLUG;

  const visibleItems =
    activeSlug === "all"
      ? initialItems
      : activeSlug === PORTRAITS_SLUG
        ? []
        : initialItems.filter((item) => item.albumSlug === activeSlug);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !albumSlug) {
      setNotice({ tone: "err", text: "Please choose an album and an image file." });
      return;
    }

    if (!(ALLOWED_IMAGE_MIME_TYPES as readonly string[]).includes(file.type)) {
      setNotice({
        tone: "err",
        text: "Only JPEG, PNG, or WebP photographs are supported.",
      });
      return;
    }
    if (file.size > MAX_GUEST_UPLOAD_BYTES) {
      setNotice({
        tone: "err",
        text: "Photographs must be 8 MB or smaller.",
      });
      return;
    }

    setUploading(true);
    setNotice(null);

    try {
      const signRes = await fetch("/api/gallery/upload-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          albumSlug,
          mimeType: file.type,
          fileSizeBytes: file.size,
          uploaderName,
          caption,
        }),
      });
      const signData = (await signRes.json()) as {
        error?: string;
        signedUrl?: string;
        storagePath?: string;
      };
      if (!signRes.ok || !signData.signedUrl || !signData.storagePath) {
        setNotice({
          tone: "err",
          text: signData.error ?? "Unable to prepare a secure upload link.",
        });
        return;
      }

      const putRes = await fetch(signData.signedUrl, {
        method: "PUT",
        headers: { "Content-Type": file.type },
        body: file,
      });
      if (!putRes.ok) {
        setNotice({
          tone: "err",
          text: "Upload transfer failed. Please try again with a smaller photo.",
        });
        return;
      }

      const completeRes = await fetch("/api/gallery/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          albumSlug,
          storagePath: signData.storagePath,
          uploaderName,
          caption,
        }),
      });
      const completeData = (await completeRes.json()) as { error?: string };
      if (!completeRes.ok) {
        setNotice({
          tone: "err",
          text: completeData.error ?? "Photo validation failed.",
        });
        return;
      }

      setFile(null);
      setCaption("");
      setUploadOpen(false);
      setNotice({
        tone: "ok",
        text: "Photograph received in our private quarantine queue. After review and EXIF metadata stripping, it will appear in the gallery.",
      });
    } catch {
      setNotice({
        tone: "err",
        text: "Network error while uploading photograph. Please try again.",
      });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-10">
      <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
        <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
          <button
            type="button"
            onClick={() => setActiveSlug("all")}
            className={`min-h-11 rounded-[var(--radius-editorial)] border px-4 text-xs uppercase tracking-[0.14em] transition-colors cursor-pointer ${
              activeSlug === "all"
                ? "border-olive bg-olive text-ivory"
                : "border-linen bg-ivory text-ink-muted hover:border-gold-ink"
            }`}
          >
            All Moments
          </button>
          <button
            type="button"
            onClick={() => setActiveSlug(PORTRAITS_SLUG)}
            className={`min-h-11 rounded-[var(--radius-editorial)] border px-4 text-xs uppercase tracking-[0.14em] transition-colors cursor-pointer ${
              activeSlug === PORTRAITS_SLUG
                ? "border-olive bg-olive text-ivory"
                : "border-linen bg-ivory text-ink-muted hover:border-gold-ink"
            }`}
          >
            Couple Portraits
          </button>
          {albums.map((album) => (
            <button
              key={album.id}
              type="button"
              onClick={() => setActiveSlug(album.slug)}
              className={`min-h-11 rounded-[var(--radius-editorial)] border px-4 text-xs uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                activeSlug === album.slug
                  ? "border-olive bg-olive text-ivory"
                  : "border-linen bg-ivory text-ink-muted hover:border-gold-ink"
              }`}
            >
              {album.title}
            </button>
          ))}
        </div>

        {configured && uploadsEnabled && albums.length > 0 ? (
          <Button variant="primary" onClick={() => setUploadOpen((prev) => !prev)}>
            <UploadCloud className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            {uploadOpen ? "Close Upload" : "Share a Photo"}
          </Button>
        ) : (
          <Badge tone="neutral">
            {!configured ? "Storage Not Connected" : "Guest Uploads Closed"}
          </Badge>
        )}
      </div>

      {notice ? (
        <div
          role={notice.tone === "err" ? "alert" : "status"}
          className={`rounded-[var(--radius-editorial)] border px-5 py-3.5 text-sm ${
            notice.tone === "err"
              ? "border-danger/30 bg-danger-bg text-danger"
              : "border-olive/30 bg-olive-mist text-olive-deep"
          }`}
        >
          {notice.text}
        </div>
      ) : null}

      {uploadOpen && configured && uploadsEnabled ? (
        <Card tone="ivory" className="mx-auto max-w-2xl border-gold/35">
          <form onSubmit={handleUpload} className="space-y-4">
            <div className="flex flex-col gap-2">
              <label
                htmlFor="gallery-album"
                className="text-xs font-medium uppercase tracking-[0.16em] text-ink-muted"
              >
                Album
              </label>
              <select
                id="gallery-album"
                value={albumSlug}
                onChange={(e) => setAlbumSlug(e.target.value)}
                className="min-h-11 rounded-[var(--radius-editorial)] border border-linen bg-ivory px-3.5 text-sm text-obsidian"
              >
                {albums.map((a) => (
                  <option key={a.id} value={a.slug}>
                    {a.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                id="gallery-uploader"
                label="Your name (optional)"
                maxLength={80}
                value={uploaderName}
                onChange={(e) => setUploaderName(e.target.value)}
              />
              <Input
                id="gallery-caption"
                label="Caption (optional)"
                maxLength={240}
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
              />
            </div>

            <div className="flex flex-col gap-2">
              <label
                htmlFor="gallery-file"
                className="text-xs font-medium uppercase tracking-[0.16em] text-ink-muted"
              >
                Photograph (JPEG, PNG, or WebP · max 8 MB)
              </label>
              <input
                id="gallery-file"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                className="block w-full rounded-[var(--radius-editorial)] border border-dashed border-linen bg-ivory-soft p-3 text-sm text-obsidian"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <p className="text-xs text-ink-muted">
                Uploads enter a private quarantine bucket and are sanitized before display.
              </p>
              <Button type="submit" variant="primary" isLoading={uploading}>
                Upload for Review
              </Button>
            </div>
          </form>
        </Card>
      ) : null}

      {/* Curated Couple Portraits (all 6 uploaded photos) */}
      {showPortraits ? (
        <div className="space-y-4">
          <div className="flex items-baseline justify-between border-b border-linen/60 pb-2">
            <h2 className="font-serif text-2xl text-obsidian sm:text-3xl">
              {weddingConfig.couple.groomDisplayName.value} &amp;{" "}
              {weddingConfig.couple.brideDisplayName.value}
            </h2>
            <span className="text-[0.68rem] uppercase tracking-[0.16em] text-gold-ink">
              {couplePortraits.length} photographs
            </span>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
            {couplePortraits.map((photo) => (
              <button
                key={photo.id}
                type="button"
                onClick={() =>
                  setSelectedPhoto({
                    src: photo.src,
                    alt: photo.alt,
                    caption: photo.caption,
                  })
                }
                className="group overflow-hidden rounded-[var(--radius-card)] border border-linen/70 bg-ivory p-1.5 text-left shadow-[var(--shadow-paper)] transition-transform duration-200 hover:-translate-y-0.5 cursor-pointer"
              >
                <EditorialImage
                  src={photo.src}
                  alt={photo.alt}
                  width={760}
                  height={1013}
                  sizes="(max-width: 1024px) 46vw, 340px"
                  fallbackTone="light"
                  fallbackLabel={photo.caption}
                  wrapperClassName="aspect-[3/4] w-full bg-beige"
                  className="h-full w-full object-cover object-[50%_18%] transition-transform duration-300 group-hover:scale-[1.02]"
                />
                <p className="px-2 pb-1.5 pt-2.5 text-center font-serif text-sm text-obsidian sm:text-base">
                  {photo.caption}
                </p>
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {/* Published Guest / Ceremony Album Photographs */}
      {showGuestGrid ? (
        visibleItems.length > 0 ? (
          <div className="space-y-4">
            {activeSlug === "all" ? (
              <div className="flex items-baseline justify-between border-b border-linen/60 pb-2">
                <h2 className="font-serif text-2xl text-obsidian sm:text-3xl">
                  Ceremony &amp; Guest Moments
                </h2>
                <span className="text-[0.68rem] uppercase tracking-[0.16em] text-gold-ink">
                  {visibleItems.length} shared
                </span>
              </div>
            ) : null}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {visibleItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    setSelectedPhoto({
                      src: item.imageUrl,
                      alt: item.altText,
                      caption: item.caption,
                    })
                  }
                  className="group overflow-hidden rounded-[var(--radius-card)] border border-linen/70 bg-ivory text-left shadow-[var(--shadow-paper)] transition-transform duration-200 hover:-translate-y-0.5 cursor-pointer"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-beige">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.imageUrl}
                      alt={item.altText}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  </div>
                  {item.caption || item.uploaderName ? (
                    <div className="space-y-1 p-4">
                      {item.caption ? (
                        <p className="text-sm text-obsidian">{item.caption}</p>
                      ) : null}
                      {item.uploaderName ? (
                        <p className="text-xs uppercase tracking-[0.14em] text-ink-muted">
                          Shared by {item.uploaderName}
                        </p>
                      ) : null}
                    </div>
                  ) : null}
                </button>
              ))}
            </div>
          </div>
        ) : activeSlug !== "all" ? (
          <EmptyState
            title="No published photographs yet"
            description={
              configured
                ? "Approved ceremony and celebration photographs will appear in this album."
                : "Connect your Supabase project and private storage buckets to enable moderated guest uploads and gallery albums."
            }
          />
        ) : (
          <p className="border-t border-linen/60 pt-6 text-center text-xs leading-relaxed text-ink-muted">
            More ceremony and celebration photographs will be added after the Betrothal (16
            January 2027) and Wedding (23 January 2027).
          </p>
        )
      ) : null}

      {selectedPhoto ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Gallery photograph preview"
          className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/85 p-4 backdrop-blur-sm"
          onClick={() => setSelectedPhoto(null)}
        >
          <div
            className="relative max-h-[90svh] max-w-4xl overflow-hidden rounded-[var(--radius-card)] border border-gold/40 bg-ivory"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedPhoto(null)}
              aria-label="Close photograph preview"
              className="absolute right-3 top-3 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full bg-obsidian/70 text-ivory hover:bg-obsidian cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={selectedPhoto.src}
              alt={selectedPhoto.alt}
              className="max-h-[75svh] w-auto object-contain"
            />
            {selectedPhoto.caption ? (
              <p className="px-5 py-3 text-center font-serif text-base text-obsidian">
                {selectedPhoto.caption}
              </p>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
