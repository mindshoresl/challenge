import { Image, Page, Text, View } from '@react-pdf/renderer';
import type { ExportDocument } from '../export-document.js';
import { PageFooter } from './PageFooter.js';
import { PageHeader } from './PageHeader.js';
import { styles } from './theme.js';

export function Cover({ data }: { data: ExportDocument }) {
  const { name, description, createdAt, imageCount, sheets } = data;

  const picture = sheets.find((sheet) => sheet.picture)?.picture;

  return (
    <Page size="A4" style={[styles.page, styles.coverPage]}>
      <PageHeader onDark />
      <View style={styles.cover}>
        {picture ? <Image src={picture} style={styles.coverPicture} /> : null}
        <Text style={styles.coverTitle}>{name}</Text>
        <View style={styles.coverRule} />
        {description ? <Text style={styles.coverDescription}>{description}</Text> : null}
        <Text style={styles.coverMuted}>
          {createdAt} · {imageCount === 1 ? '1 imagen' : `${imageCount} imágenes`}
        </Text>
        {sheets.length < imageCount ? (
          <Text style={styles.coverMuted}>
            Este documento incluye las primeras {sheets.length} de {imageCount} imágenes, en el
            orden de la colección.
          </Text>
        ) : null}
      </View>
      <PageFooter name={name} />
    </Page>
  );
}
