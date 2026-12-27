type PanelImageSize = { url?: string | null; width?: number | null };

export type PanelPhoto = PanelImageSize & {
  id: number;
  alt?: string | null;
  sizes?: Partial<Record<"miniature" | "carte" | "grande" | "pleine", PanelImageSize>>;
};

export type PanelRealisation = {
  id: number;
  titre: string;
  enAvant?: boolean | null;
  infos?: { categorie?: string | null } | null;
  photos?: PanelPhoto[] | null;
};
