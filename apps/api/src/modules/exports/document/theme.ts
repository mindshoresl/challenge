import { createRequire } from 'node:module';
import { Font, StyleSheet } from '@react-pdf/renderer';

const require = createRequire(import.meta.url);

/** DejaVu ships whole TTF files, with accents, ñ and the symbols NASA texts use. */
Font.register({
  family: 'DejaVu',
  fonts: [
    { src: require.resolve('dejavu-fonts-ttf/ttf/DejaVuSans.ttf') },
    { src: require.resolve('dejavu-fonts-ttf/ttf/DejaVuSans-Bold.ttf'), fontWeight: 'bold' },
  ],
});
// The default hyphenation is English: words are never split.
Font.registerHyphenationCallback((word) => [word]);

/**
 * The colours of the web: the dark ones on the cover and around the pictures. The sheets stay
 * light, so they can be printed, with a darker accent to be readable on white.
 */
export const COLORS = {
  canvas: '#050b1f',
  ink: '#eaf0ff',
  muted: '#9db0d8',
  accent: '#3fb6ff',
  nebula: '#8c7cff',
  text: '#0b1636',
  textMuted: '#47557a',
  accentOnWhite: '#0a5c96',
  line: '#d5dcee',
  tint: '#eef2fc',
};

export const styles = StyleSheet.create({
  page: {
    fontFamily: 'DejaVu',
    fontSize: 10,
    lineHeight: 1.45,
    color: COLORS.text,
    paddingTop: 58,
    paddingHorizontal: 40,
    paddingBottom: 56,
  },
  coverPage: { backgroundColor: COLORS.canvas, color: COLORS.ink },
  header: {
    position: 'absolute',
    top: 22,
    right: 40,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  mark: { width: 20, height: 20 },
  brand: { fontSize: 11, fontWeight: 'bold', letterSpacing: 1 },
  brandOnDark: { color: COLORS.ink },
  cover: { flexGrow: 1, justifyContent: 'flex-end', gap: 12, paddingBottom: 12 },
  coverTitle: { fontSize: 30, fontWeight: 'bold', lineHeight: 1.2 },
  coverRule: { width: 64, height: 3, backgroundColor: COLORS.accent },
  coverDescription: { fontSize: 12 },
  coverPicture: { height: 400, objectFit: 'cover', borderRadius: 10, marginBottom: 12 },
  coverMuted: { color: COLORS.muted },
  title: { fontSize: 17, fontWeight: 'bold', lineHeight: 1.25 },
  titleRule: {
    width: 48,
    height: 2,
    marginTop: 6,
    marginBottom: 12,
    backgroundColor: COLORS.accentOnWhite,
  },
  heading: {
    fontSize: 11,
    fontWeight: 'bold',
    color: COLORS.accentOnWhite,
    marginTop: 12,
    marginBottom: 4,
  },
  paragraph: { marginBottom: 4 },
  muted: { color: COLORS.textMuted },
  // A dark mat: whatever the shape of the picture, it takes the whole width.
  frame: { marginBottom: 12, borderRadius: 10, backgroundColor: COLORS.canvas, padding: 8 },
  picture: { height: 410, objectFit: 'contain' },
  missingPicture: {
    height: 80,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  facts: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingTop: 8,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: COLORS.line,
  },
  fact: { width: '33.33%', paddingRight: 10, paddingBottom: 8 },
  factLabel: { fontSize: 8, fontWeight: 'bold', color: COLORS.textMuted },
  noteHeading: { marginTop: 0 },
  note: {
    marginTop: 12,
    paddingLeft: 10,
    borderLeftWidth: 3,
    borderColor: COLORS.accentOnWhite,
  },
  ai: {
    marginTop: 12,
    paddingHorizontal: 12,
    paddingBottom: 10,
    backgroundColor: COLORS.tint,
    borderRadius: 6,
  },
  link: { marginTop: 10, color: COLORS.accentOnWhite },
  footer: {
    position: 'absolute',
    bottom: 24,
    left: 40,
    right: 40,
    textAlign: 'center',
    fontSize: 8,
    // Readable on the white sheets and on the dark cover.
    color: '#66769c',
  },
});
