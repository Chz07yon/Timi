import { z } from 'zod';

export const HexColorSchema = z
  .string()
  .regex(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/, 'Must be a valid hex color (#RRGGBB)');

export const SoundWaveformSchema = z.enum(['sine', 'square', 'triangle', 'sawtooth']);

export const SoundNoteSchema = z.object({
  frequency: z.number().min(40).max(8000),
  durationMs: z.number().min(10).max(5000),
  delayMs: z.number().min(0).max(5000).default(0),
  gain: z.number().min(0).max(1).default(0.35),
  waveform: SoundWaveformSchema.default('triangle'),
});

export const SoundPresetObjectSchema = z.object({
  enabled: z.boolean().default(true),
  notes: z.array(SoundNoteSchema).default([]),
});

export const SoundPresetSchema = z.union([z.string().min(1), SoundPresetObjectSchema]);

export const ClockStyleSchema = z.enum(['digital', 'flip', 'minimal', 'hotbar']);
export const ProgressStyleSchema = z.enum(['bar', 'xp-bar']);
export const BackgroundTypeSchema = z.enum([
  'parallax-pixel',
  'voxel-world',
  'gradient',
  'grid',
  'solid',
]);
export const BackgroundVariantSchema = z.enum(['day', 'dusk', 'night']);
export const SceneryItemSchema = z.enum([
  'floating-island',
  'grass-hills',
  'oak-trees',
  'blocky-clouds',
  'cave-ores',
  'torches',
  'square-sun-moon',
  'stars',
  'clouds',
  'sun-moon',
  'trees',
  'wind-turbines',
  'solar-panels',
  'crane',
  'bridge',
  'particles',
]);

export const UrgencyAnimationSchema = z.enum(['none', 'pulse', 'shake', 'bounce', 'tnt-shake']);
export const ColonAnimationSchema = z.enum(['blink', 'pulse', 'solid']);
export const OrganizerShapeSchema = z.enum(['round', 'circle', 'square', 'rounded']);

export const ThemeColorsSchema = z.object({
  bg: HexColorSchema,
  panel: HexColorSchema,
  panelDark: HexColorSchema,
  primary: HexColorSchema,
  primaryDark: HexColorSchema,
  accent: HexColorSchema,
  sky: HexColorSchema,
  dirt: HexColorSchema,
  stone: HexColorSchema,
  warning: HexColorSchema,
  urgent: HexColorSchema,
  text: HexColorSchema,
  textShadow: HexColorSchema,
});

export const ThemeFontsSchema = z.object({
  display: z.string().min(1),
  body: z.string().min(1),
});

export const ThemeBackgroundSchema = z.object({
  type: BackgroundTypeSchema,
  variants: z.array(BackgroundVariantSchema).min(1),
  scenery: z.array(SceneryItemSchema),
});

export const ThemeEffectsSchema = z.object({
  pixelated: z.boolean(),
  textShadow: z.union([z.string().min(1), z.boolean()]),
  urgencyAnimation: UrgencyAnimationSchema,
  colonAnimation: ColonAnimationSchema,
});

export const ThemeOrganizerSchema = z.object({
  name: z.string().min(1),
  logo: z.string().min(1),
  shape: OrganizerShapeSchema.default('round'),
});

export const ThemeBrandSchema = z.object({
  eventLogo: z.string().min(1),
  tagline: z.string(),
  organizers: z.array(ThemeOrganizerSchema),
});

export const ThemeSoundsSchema = z.object({
  hourChime: SoundPresetSchema,
  announcement: SoundPresetSchema,
  final10: SoundPresetSchema,
  end: SoundPresetSchema,
});

export const DEFAULT_THEME_LABELS = {
  eventTitle: 'SUSTAIN-IQ',
  clockLabel: 'LOCAL WORLD TIME',
  countdownLabel: '24H EVENT COUNTDOWN',
  countdownProgressTitle: 'Hackathon Progress',
  countdownStartsInPrefix: 'Starts in',
  countdownEndsInPrefix: 'Ends in',
  countdownCompleteLabel: 'Hackathon Complete!',
  enableSoundButtonLabel: 'Enable sound',
  dismissSoundPromptLabel: 'Mute',
  tickerDurationLabel: 'TICKER DURATION (SEC)',
  queuedTickersLabel: 'QUEUED TICKERS',
  organizedByLabel: 'Organized by',
  organizerSwitchSeconds: 20,
  advancementToastTitle: 'Advancement Unlocked!',
  countdownNormalBadge: 'CRAFTING',
  countdownWarningBadge: 'FINAL HOUR',
  countdownCriticalBadge: 'FINAL 10 MIN',
  countdownCompleteBadge: 'CRAFTED',
  controlsTitle: 'SUSTAIN-IQ OPERATOR CONSOLE',
  openDisplayLabel: 'OPEN /DISPLAY',
  syncConnectedLabel: 'SYNC: BROADCAST CHANNEL LIVE',
  syncFallbackLabel: 'SYNC: STANDALONE SYSTEM CLOCK',
  showSecondsLabel: 'SHOW SECONDS',
  blinkColonLabel: 'BLINKING COLON',
  showDateLabel: 'SHOW DATE LINE',
  showEventNameLabel: 'SHOW EVENT NAME',
  showCountdownLabel: 'SHOW EVENT COUNTDOWN',
  soundToggleLabel: 'SOUND EFFECTS',
  eventNameInputLabel: 'EVENT NAME',
  eventNamePlaceholder: 'SUSTAIN-IQ',
  resetEventNameLabel: 'THEME DEFAULT',
  timezoneLabel: 'IANA TIMEZONE',
  timezonePlaceholder: 'Asia/Kolkata',
  timezoneApplyLabel: 'APPLY TZ',
  timezoneResetLabel: 'DEFAULT',
  timezoneInvalidLabel: 'INVALID IANA TIMEZONE',
  eventStartLabel: 'EVENT START',
  eventEndLabel: 'EVENT END',
  add10MinLabel: '+10 MIN',
  sub10MinLabel: '-10 MIN',
  reset24hLabel: '24H FROM NOW',
  timerStartLabel: 'START',
  timerResumeLabel: 'RESUME',
  timerPauseLabel: 'PAUSE',
  timerResetLabel: 'RESET',
  timerPausedPrefix: 'Paused',
  timerAdjustMinutesLabel: 'ADJUST TIME (MINUTES)',
  timerAddAmountLabel: '+ ADD',
  timerSubAmountLabel: '- SUBTRACT',
  timerSetDurationLabel: 'SET DURATION (H : M : S)',
  timerApplyDurationLabel: 'SET TIMER',
  announcementLabel: 'ANNOUNCEMENT',
  announcementPlaceholder: 'Type an announcement for the big screen...',
  sendTickerLabel: 'Send as ticker',
  sendTakeoverLabel: 'Center Achievement Fade',
  clearAnnouncementLabel: 'CLEAR',
  takeoverBadgeLabel: 'ANNOUNCEMENT',
  annKindFieldLabel: 'ANNOUNCEMENT TYPE',
  annIconFieldLabel: 'ICON',
  annTitleFieldLabel: 'CUSTOM HEADER (OPTIONAL)',
  annTitlePlaceholder: 'Uses selected type if blank',
  annAutoFadeLabel: 'HOLD DURATION (SEC, 0 = STAY)',
  annKindAdvancementLabel: 'Advancement',
  annKindWarningLabel: 'Warning',
  annKindNoteLabel: 'Note',
  annKindAnnouncementLabel: 'Announcement',
  annKindUpdateLabel: 'Update',
  previewTitle: 'LIVE MINI-PREVIEW (/DISPLAY)',
  defaultTimeZone: 'Asia/Kolkata',
  countdownDurationHours: 24,
  warningThresholdSeconds: 3600,
  criticalThresholdSeconds: 600,
  studioTitle: 'THEME STUDIO',
  studioThemeSelectLabel: 'ACTIVE THEME',
  studioSaveLabel: 'SAVE THEME',
  studioDuplicateLabel: 'DUPLICATE',
  studioDeleteLabel: 'DELETE',
  studioImportLabel: 'IMPORT JSON',
  studioExportLabel: 'EXPORT JSON',
  studioResetPresetLabel: 'RESET PRESET',
  studioLogoExtractLabel: 'UPLOAD LOGO & EXTRACT PALETTE',
  studioContrastLabel: 'WCAG CONTRAST CHECK',
  studioContrastLowWarning: 'LOW CONTRAST WARNING — BELOW WCAG AA (4.5:1)',
  studioContrastPass: 'WCAG AA CONTRAST OK',
  studioTestSoundLabel: 'TEST',
  panicButtonLabel: 'PANIC: STAND BY',
  panicResumeLabel: 'RESUME DISPLAY',
  panicTitle: 'Please stand by',
  panicSubtitle: 'DISPLAY TEMPORARILY PAUSED',
  showQrLabel: 'SHOW QR CODE BLOCK',
  qrSectionTitle: 'QR CODE BLOCK',
  qrModeLabel: 'QR MODE',
  qrLinkModeLabel: 'Submission Link',
  qrWifiModeLabel: 'Wi-Fi',
  qrLabelInputLabel: 'QR CAPTION',
  qrUrlLabel: 'SUBMISSION URL',
  qrSsidLabel: 'WI-FI SSID',
  qrPasswordLabel: 'WI-FI PASSWORD',
  qrSecurityLabel: 'SECURITY',
  mobsSectionTitle: 'VOXEL CHARACTERS & FUNNY MOMENTS',
  mobsEnabledLabel: 'SHOW CHARACTERS ON SCREEN',
  mobsAutoSpawnLabel: 'AUTO RANDOM SPAWNS',
  mobsIntervalLabel: 'AUTO INTERVAL (SEC)',
  mobsFunnyChanceLabel: 'FUNNY MOMENT CHANCE (%)',
  mobsCharacterLabel: 'CHARACTER',
  mobsDirectionLabel: 'DIRECTION',
  mobsPaceLabel: 'SPEED',
  mobsFunnyMomentLabel: 'FUNNY MOMENT',
  mobsSpawnBtnLabel: 'SPAWN CHARACTER',
  mobsFunnyBtnLabel: 'RANDOM FUNNY MOMENT',
  mobsClearBtnLabel: 'CLEAR SCREEN',
  displayModeLabel: 'MAIN DISPLAY',
  displayModeCountdownLabel: '24h Countdown Timer',
  displayModeClockLabel: '24h Time of Day',
  shortcutsHintLabel: 'Shortcuts: [F] Fullscreen • [A] Announcement • [M] Mute • [S] Seconds',
} as const;

export const ThemeLabelsSchema = z
  .object({
    eventTitle: z.string().default(DEFAULT_THEME_LABELS.eventTitle),
    clockLabel: z.string().default(DEFAULT_THEME_LABELS.clockLabel),
    countdownLabel: z.string().default(DEFAULT_THEME_LABELS.countdownLabel),
    countdownProgressTitle: z.string().default(DEFAULT_THEME_LABELS.countdownProgressTitle),
    countdownStartsInPrefix: z.string().default(DEFAULT_THEME_LABELS.countdownStartsInPrefix),
    countdownEndsInPrefix: z.string().default(DEFAULT_THEME_LABELS.countdownEndsInPrefix),
    countdownCompleteLabel: z.string().default(DEFAULT_THEME_LABELS.countdownCompleteLabel),
    enableSoundButtonLabel: z.string().default(DEFAULT_THEME_LABELS.enableSoundButtonLabel),
    dismissSoundPromptLabel: z.string().default(DEFAULT_THEME_LABELS.dismissSoundPromptLabel),
    tickerDurationLabel: z.string().default(DEFAULT_THEME_LABELS.tickerDurationLabel),
    queuedTickersLabel: z.string().default(DEFAULT_THEME_LABELS.queuedTickersLabel),
    organizedByLabel: z.string().default(DEFAULT_THEME_LABELS.organizedByLabel),
    organizerSwitchSeconds: z.number().min(5).max(300).default(DEFAULT_THEME_LABELS.organizerSwitchSeconds),
    advancementToastTitle: z.string().default(DEFAULT_THEME_LABELS.advancementToastTitle),
    countdownNormalBadge: z.string().default(DEFAULT_THEME_LABELS.countdownNormalBadge),
    countdownWarningBadge: z.string().default(DEFAULT_THEME_LABELS.countdownWarningBadge),
    countdownCriticalBadge: z.string().default(DEFAULT_THEME_LABELS.countdownCriticalBadge),
    countdownCompleteBadge: z.string().default(DEFAULT_THEME_LABELS.countdownCompleteBadge),
    controlsTitle: z.string().default(DEFAULT_THEME_LABELS.controlsTitle),
    openDisplayLabel: z.string().default(DEFAULT_THEME_LABELS.openDisplayLabel),
    syncConnectedLabel: z.string().default(DEFAULT_THEME_LABELS.syncConnectedLabel),
    syncFallbackLabel: z.string().default(DEFAULT_THEME_LABELS.syncFallbackLabel),
    showSecondsLabel: z.string().default(DEFAULT_THEME_LABELS.showSecondsLabel),
    blinkColonLabel: z.string().default(DEFAULT_THEME_LABELS.blinkColonLabel),
    showDateLabel: z.string().default(DEFAULT_THEME_LABELS.showDateLabel),
    showEventNameLabel: z.string().default(DEFAULT_THEME_LABELS.showEventNameLabel),
    showCountdownLabel: z.string().default(DEFAULT_THEME_LABELS.showCountdownLabel),
    soundToggleLabel: z.string().default(DEFAULT_THEME_LABELS.soundToggleLabel),
    eventNameInputLabel: z.string().default(DEFAULT_THEME_LABELS.eventNameInputLabel),
    eventNamePlaceholder: z.string().default(DEFAULT_THEME_LABELS.eventNamePlaceholder),
    resetEventNameLabel: z.string().default(DEFAULT_THEME_LABELS.resetEventNameLabel),
    timezoneLabel: z.string().default(DEFAULT_THEME_LABELS.timezoneLabel),
    timezonePlaceholder: z.string().default(DEFAULT_THEME_LABELS.timezonePlaceholder),
    timezoneApplyLabel: z.string().default(DEFAULT_THEME_LABELS.timezoneApplyLabel),
    timezoneResetLabel: z.string().default(DEFAULT_THEME_LABELS.timezoneResetLabel),
    timezoneInvalidLabel: z.string().default(DEFAULT_THEME_LABELS.timezoneInvalidLabel),
    eventStartLabel: z.string().default(DEFAULT_THEME_LABELS.eventStartLabel),
    eventEndLabel: z.string().default(DEFAULT_THEME_LABELS.eventEndLabel),
    add10MinLabel: z.string().default(DEFAULT_THEME_LABELS.add10MinLabel),
    sub10MinLabel: z.string().default(DEFAULT_THEME_LABELS.sub10MinLabel),
    reset24hLabel: z.string().default(DEFAULT_THEME_LABELS.reset24hLabel),
    timerStartLabel: z.string().default(DEFAULT_THEME_LABELS.timerStartLabel),
    timerResumeLabel: z.string().default(DEFAULT_THEME_LABELS.timerResumeLabel),
    timerPauseLabel: z.string().default(DEFAULT_THEME_LABELS.timerPauseLabel),
    timerResetLabel: z.string().default(DEFAULT_THEME_LABELS.timerResetLabel),
    timerPausedPrefix: z.string().default(DEFAULT_THEME_LABELS.timerPausedPrefix),
    timerAdjustMinutesLabel: z.string().default(DEFAULT_THEME_LABELS.timerAdjustMinutesLabel),
    timerAddAmountLabel: z.string().default(DEFAULT_THEME_LABELS.timerAddAmountLabel),
    timerSubAmountLabel: z.string().default(DEFAULT_THEME_LABELS.timerSubAmountLabel),
    timerSetDurationLabel: z.string().default(DEFAULT_THEME_LABELS.timerSetDurationLabel),
    timerApplyDurationLabel: z.string().default(DEFAULT_THEME_LABELS.timerApplyDurationLabel),
    announcementLabel: z.string().default(DEFAULT_THEME_LABELS.announcementLabel),
    announcementPlaceholder: z.string().default(DEFAULT_THEME_LABELS.announcementPlaceholder),
    sendTickerLabel: z.string().default(DEFAULT_THEME_LABELS.sendTickerLabel),
    sendTakeoverLabel: z.string().default(DEFAULT_THEME_LABELS.sendTakeoverLabel),
    clearAnnouncementLabel: z.string().default(DEFAULT_THEME_LABELS.clearAnnouncementLabel),
    takeoverBadgeLabel: z.string().default(DEFAULT_THEME_LABELS.takeoverBadgeLabel),
    annKindFieldLabel: z.string().default(DEFAULT_THEME_LABELS.annKindFieldLabel),
    annIconFieldLabel: z.string().default(DEFAULT_THEME_LABELS.annIconFieldLabel),
    annTitleFieldLabel: z.string().default(DEFAULT_THEME_LABELS.annTitleFieldLabel),
    annTitlePlaceholder: z.string().default(DEFAULT_THEME_LABELS.annTitlePlaceholder),
    annAutoFadeLabel: z.string().default(DEFAULT_THEME_LABELS.annAutoFadeLabel),
    annKindAdvancementLabel: z.string().default(DEFAULT_THEME_LABELS.annKindAdvancementLabel),
    annKindWarningLabel: z.string().default(DEFAULT_THEME_LABELS.annKindWarningLabel),
    annKindNoteLabel: z.string().default(DEFAULT_THEME_LABELS.annKindNoteLabel),
    annKindAnnouncementLabel: z.string().default(DEFAULT_THEME_LABELS.annKindAnnouncementLabel),
    annKindUpdateLabel: z.string().default(DEFAULT_THEME_LABELS.annKindUpdateLabel),
    previewTitle: z.string().default(DEFAULT_THEME_LABELS.previewTitle),
    defaultTimeZone: z.string().default(DEFAULT_THEME_LABELS.defaultTimeZone),
    countdownDurationHours: z.number().min(1).max(168).default(DEFAULT_THEME_LABELS.countdownDurationHours),
    warningThresholdSeconds: z.number().min(60).default(DEFAULT_THEME_LABELS.warningThresholdSeconds),
    criticalThresholdSeconds: z.number().min(10).default(DEFAULT_THEME_LABELS.criticalThresholdSeconds),
    studioTitle: z.string().default(DEFAULT_THEME_LABELS.studioTitle),
    studioThemeSelectLabel: z.string().default(DEFAULT_THEME_LABELS.studioThemeSelectLabel),
    studioSaveLabel: z.string().default(DEFAULT_THEME_LABELS.studioSaveLabel),
    studioDuplicateLabel: z.string().default(DEFAULT_THEME_LABELS.studioDuplicateLabel),
    studioDeleteLabel: z.string().default(DEFAULT_THEME_LABELS.studioDeleteLabel),
    studioImportLabel: z.string().default(DEFAULT_THEME_LABELS.studioImportLabel),
    studioExportLabel: z.string().default(DEFAULT_THEME_LABELS.studioExportLabel),
    studioResetPresetLabel: z.string().default(DEFAULT_THEME_LABELS.studioResetPresetLabel),
    studioLogoExtractLabel: z.string().default(DEFAULT_THEME_LABELS.studioLogoExtractLabel),
    studioContrastLabel: z.string().default(DEFAULT_THEME_LABELS.studioContrastLabel),
    studioContrastLowWarning: z.string().default(DEFAULT_THEME_LABELS.studioContrastLowWarning),
    studioContrastPass: z.string().default(DEFAULT_THEME_LABELS.studioContrastPass),
    studioTestSoundLabel: z.string().default(DEFAULT_THEME_LABELS.studioTestSoundLabel),
    panicButtonLabel: z.string().default(DEFAULT_THEME_LABELS.panicButtonLabel),
    panicResumeLabel: z.string().default(DEFAULT_THEME_LABELS.panicResumeLabel),
    panicTitle: z.string().default(DEFAULT_THEME_LABELS.panicTitle),
    panicSubtitle: z.string().default(DEFAULT_THEME_LABELS.panicSubtitle),
    showQrLabel: z.string().default(DEFAULT_THEME_LABELS.showQrLabel),
    qrSectionTitle: z.string().default(DEFAULT_THEME_LABELS.qrSectionTitle),
    qrModeLabel: z.string().default(DEFAULT_THEME_LABELS.qrModeLabel),
    qrLinkModeLabel: z.string().default(DEFAULT_THEME_LABELS.qrLinkModeLabel),
    qrWifiModeLabel: z.string().default(DEFAULT_THEME_LABELS.qrWifiModeLabel),
    qrLabelInputLabel: z.string().default(DEFAULT_THEME_LABELS.qrLabelInputLabel),
    qrUrlLabel: z.string().default(DEFAULT_THEME_LABELS.qrUrlLabel),
    qrSsidLabel: z.string().default(DEFAULT_THEME_LABELS.qrSsidLabel),
    qrPasswordLabel: z.string().default(DEFAULT_THEME_LABELS.qrPasswordLabel),
    qrSecurityLabel: z.string().default(DEFAULT_THEME_LABELS.qrSecurityLabel),
    mobsSectionTitle: z.string().default(DEFAULT_THEME_LABELS.mobsSectionTitle),
    mobsEnabledLabel: z.string().default(DEFAULT_THEME_LABELS.mobsEnabledLabel),
    mobsAutoSpawnLabel: z.string().default(DEFAULT_THEME_LABELS.mobsAutoSpawnLabel),
    mobsIntervalLabel: z.string().default(DEFAULT_THEME_LABELS.mobsIntervalLabel),
    mobsFunnyChanceLabel: z.string().default(DEFAULT_THEME_LABELS.mobsFunnyChanceLabel),
    mobsCharacterLabel: z.string().default(DEFAULT_THEME_LABELS.mobsCharacterLabel),
    mobsDirectionLabel: z.string().default(DEFAULT_THEME_LABELS.mobsDirectionLabel),
    mobsPaceLabel: z.string().default(DEFAULT_THEME_LABELS.mobsPaceLabel),
    mobsFunnyMomentLabel: z.string().default(DEFAULT_THEME_LABELS.mobsFunnyMomentLabel),
    mobsSpawnBtnLabel: z.string().default(DEFAULT_THEME_LABELS.mobsSpawnBtnLabel),
    mobsFunnyBtnLabel: z.string().default(DEFAULT_THEME_LABELS.mobsFunnyBtnLabel),
    mobsClearBtnLabel: z.string().default(DEFAULT_THEME_LABELS.mobsClearBtnLabel),
    displayModeLabel: z.string().default(DEFAULT_THEME_LABELS.displayModeLabel),
    displayModeCountdownLabel: z.string().default(DEFAULT_THEME_LABELS.displayModeCountdownLabel),
    displayModeClockLabel: z.string().default(DEFAULT_THEME_LABELS.displayModeClockLabel),
    shortcutsHintLabel: z.string().default(DEFAULT_THEME_LABELS.shortcutsHintLabel),
  })
  .default(DEFAULT_THEME_LABELS);

export const ThemeSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  colors: ThemeColorsSchema,
  fonts: ThemeFontsSchema,
  clockStyle: ClockStyleSchema,
  progressStyle: ProgressStyleSchema,
  background: ThemeBackgroundSchema,
  effects: ThemeEffectsSchema,
  brand: ThemeBrandSchema,
  sounds: ThemeSoundsSchema,
  labels: ThemeLabelsSchema,
});

export type ThemeConfig = z.infer<typeof ThemeSchema>;
export type ThemeColors = z.infer<typeof ThemeColorsSchema>;
export type ThemeFonts = z.infer<typeof ThemeFontsSchema>;
export type ClockStyle = z.infer<typeof ClockStyleSchema>;
export type ProgressStyle = z.infer<typeof ProgressStyleSchema>;
export type BackgroundType = z.infer<typeof BackgroundTypeSchema>;
export type BackgroundVariant = z.infer<typeof BackgroundVariantSchema>;
export type SceneryItem = z.infer<typeof SceneryItemSchema>;
export type UrgencyAnimation = z.infer<typeof UrgencyAnimationSchema>;
export type ColonAnimation = z.infer<typeof ColonAnimationSchema>;
export type OrganizerShape = z.infer<typeof OrganizerShapeSchema>;
export type ThemeOrganizer = z.infer<typeof ThemeOrganizerSchema>;
export type ThemeSoundPreset = z.infer<typeof SoundPresetSchema>;
export type ThemeSoundPresetObject = z.infer<typeof SoundPresetObjectSchema>;
export type ThemeSounds = z.infer<typeof ThemeSoundsSchema>;
