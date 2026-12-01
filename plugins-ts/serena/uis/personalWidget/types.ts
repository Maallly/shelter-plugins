export type WidgetImage =
  string | { fileId: string; width?: number; height?: number };

export type CoverArgs = {
  title?: string;
  subtitle?: string;
  image?: WidgetImage;
};
export type FieldArgs = {
  title?: string;
  description?: string;
  image?: WidgetImage;
};

export type PersonalWidgetArgs = {
  header: string;
  cover?: CoverArgs;
  fields?: FieldArgs[];
  userId?: string;
  onReport?: () => void;
};

export const imageSrc = (image: WidgetImage, userId = "") =>
  typeof image === "string"
    ? image
    : `https://${(window as any).GLOBAL_ENV?.CDN_HOST ?? "cdn.discordapp.com"}/widget-assets/${userId}/${image.fileId}`;
