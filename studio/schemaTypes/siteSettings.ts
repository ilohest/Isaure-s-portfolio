import { defineField, defineType } from 'sanity';
import { HomeIcon } from '@sanity/icons';

/** Réglages de la page d'accueil : un seul document, d'identifiant fixe (voir studio/structure/index.ts). */
export const SITE_SETTINGS_ID = 'siteSettings';

export const siteSettings = defineType({
  name: 'siteSettings',
  icon: HomeIcon,
  title: "Page d'accueil",
  type: 'document',
  fields: [
    defineField({
      name: 'winterMode',
      title: 'Mode hiver',
      type: 'boolean',
      initialValue: false,
      description:
        "Activé : des flocons tombent doucement sur la page d'accueil et un bonhomme de neige se pose sur le bouton « Mettre votre projet à l'eau », en français et en anglais. Cliquez ensuite sur « Publish » : le site se met à jour en quelques minutes.",
    }),
  ],
  preview: { prepare: () => ({ title: "Page d'accueil" }) },
});
