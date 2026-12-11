"use client";

import { create } from "zustand";
import { MediaContent, MediaID } from "./type";

export interface ImageEditorState {
  open: boolean;
  /** The image being edited: the image the editor was opened on, or the latest result. */
  source: MediaContent | null;
  /** The images of this editing session, oldest first: the image it was opened on, then each result. */
  versions: MediaContent[];

  openEditor: (media: MediaContent) => void;
  /** Makes another image of the session the one being edited. */
  setSource: (media: MediaContent) => void;
  /** Adds a result to the session and edits it next. */
  pushVersion: (media: MediaContent) => void;
  close: () => void;
}

/**
 * The full-screen image editor. It is global: the images that open it are rendered deep in the message list,
 * while the editor is hosted once by the chat page.
 */
export const useImageEditor = create<ImageEditorState>((set) => ({
  open: false,
  source: null,
  versions: [],

  openEditor: (media) => set({ open: true, source: media, versions: [media] }),
  setSource: (media) => set({ source: media }),
  pushVersion: (media) =>
    set((state) => ({
      source: media,
      versions: state.versions.some((v) => sameMedia(v, media)) ? state.versions : [...state.versions, media],
    })),
  close: () => set({ open: false, source: null, versions: [] }),
}));

/** Whether both contents reference the same media of the library. */
export function sameMedia(a: MediaContent, b: MediaContent): boolean {
  const id = MediaID(a);
  return id !== undefined ? id === MediaID(b) : a.url === b.url;
}
