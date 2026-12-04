import mongoose, { Model, Schema } from 'mongoose';

export type LinkItem = { label: string; href: string };
export type SocialItem = {
  label: string;
  href: string;
  network: 'facebook' | 'instagram' | 'linkedin' | 'github' | 'youtube' | 'x';
};
export type FooterContent = {
  ctaEyebrow: string;
  ctaTitle: string;
  ctaDescription: string;
  ctaLabel: string;
  ctaHref: string;
  brandDescription: string;
  exploreTitle: string;
  exploreLinks: LinkItem[];
  servicesTitle: string;
  serviceLinks: LinkItem[];
  accountTitle: string;
  accountLinks: LinkItem[];
  contactTitle: string;
  contactEmailLabel: string;
  contactEmail: string;
  websiteLabel: string;
  websiteUrl: string;
  socials: SocialItem[];
  statusText: string;
  featureOneTitle: string;
  featureOneDescription: string;
  featureTwoTitle: string;
  featureTwoDescription: string;
  featureThreeTitle: string;
  featureThreeDescription: string;
  copyrightBrand: string;
  copyrightNotice: string;
  poweredBy: string;
  poweredByUrl: string;
  closingLine: string;
};
export type PolicyContent = {
  title: string;
  description: string;
  keywords: string;
  markdown: string;
  updatedAt?: Date;
};
export type PolicySet = {
  privacy: PolicyContent;
  terms: PolicyContent;
  cookies: PolicyContent;
};
export type IntegrationContent = {
  whatsapp: {
    businessName: string;
    phoneNumberId: string;
    accessToken: string;
  };
  smtp: {
    host: string;
    port: number;
    secure: boolean;
    user: string;
    password: string;
    fromName: string;
    fromEmail: string;
  };
};
export interface ISiteSettings {
  key: string;
  footer: FooterContent;
  policies: PolicySet;
  integrations: IntegrationContent;
  updatedAt?: Date;
}

const SiteSettingsSchema = new Schema<ISiteSettings>(
  {
    key: { type: String, default: 'main', unique: true, required: true },
    footer: { type: Schema.Types.Mixed, required: true },
    policies: { type: Schema.Types.Mixed, required: true },
    integrations: { type: Schema.Types.Mixed, required: true },
  },
  { timestamps: true, versionKey: false },
);

const SiteSettings: Model<ISiteSettings> =
  mongoose.models.SiteSettings ||
  mongoose.model<ISiteSettings>('SiteSettings', SiteSettingsSchema);
export default SiteSettings;
