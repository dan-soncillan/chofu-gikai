export interface SocialLink {
  name: string;
  url: string;
  iconPath: string;
  hasBorder: boolean;
}

export const SOCIAL_LINKS: Record<string, SocialLink> = {};

export const getSocialLinksArray = (): Array<SocialLink & { key: string }> =>
  Object.entries(SOCIAL_LINKS).map(([key, link]) => ({
    ...link,
    key,
  }));
