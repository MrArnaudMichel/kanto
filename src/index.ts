/**
 * Kanto — the whole design system.
 *
 * Importing this module registers every element. Applications that only use a
 * few should import those directly instead, so the bundler can drop the rest:
 *
 *     import 'kanto-ds/components/core/kt-button';
 */

// === CORE ===
export { KtAvatar } from './components/core/kt-avatar/kt-avatar.js';
export type { KtAvatarSize, KtAvatarStatus } from './components/core/kt-avatar/kt-avatar.js';
export { KtBadge } from './components/core/kt-badge/kt-badge.js';
export type {
  KtBadgeSize,
  KtBadgeTone,
  KtBadgeVariant,
} from './components/core/kt-badge/kt-badge.js';
export { KtButton } from './components/core/kt-button/kt-button.js';
export type {
  KtButtonSize,
  KtButtonType,
  KtButtonVariant,
} from './components/core/kt-button/kt-button.js';
export { KtSplitButton } from './components/core/kt-split-button/kt-split-button.js';
export type { KtSplitButtonItem } from './components/core/kt-split-button/kt-split-button.js';
export { KtCard } from './components/core/kt-card/kt-card.js';
export type { KtCardImagePosition } from './components/core/kt-card/kt-card.js';
export { KtCode } from './components/core/kt-code/kt-code.js';
export { KtIcon } from './components/core/kt-icon/kt-icon.js';
export { KtKbd } from './components/core/kt-kbd/kt-kbd.js';

// === FORMS ===
export { KtCheckbox } from './components/forms/kt-checkbox/kt-checkbox.js';
export type { KtCheckboxSize } from './components/forms/kt-checkbox/kt-checkbox.js';
export { KtCalendar } from './components/forms/kt-calendar/kt-calendar.js';
export type { KtCalendarView } from './components/forms/kt-calendar/kt-calendar.js';
export { KtDateInput } from './components/forms/kt-date-input/kt-date-input.js';
export { KtDatePicker } from './components/forms/kt-date-picker/kt-date-picker.js';
export type {
  KtDatePickerSize,
  KtDatePreset,
} from './components/forms/kt-date-picker/kt-date-picker.js';
export { KtDragDrop } from './components/forms/kt-drag-drop/kt-drag-drop.js';
export { KtForm } from './components/forms/kt-form/kt-form.js';
export { KtInput } from './components/forms/kt-input/kt-input.js';
export type { KtInputSize } from './components/forms/kt-input/kt-input.js';
export { KtInputMenu } from './components/forms/kt-input-menu/kt-input-menu.js';
export {
  KtMultiSelect,
  type KtMultiSelectValue,
} from './components/forms/kt-multi-select/kt-multi-select.js';
export { KtLabelInput } from './components/forms/kt-label-input/kt-label-input.js';
export { KtRadio, KtRadioGroup } from './components/forms/kt-radio-group/kt-radio-group.js';
export type { KtRadioGroupOrientation } from './components/forms/kt-radio-group/kt-radio-group.js';
export { KtSelect } from './components/forms/kt-select/kt-select.js';
export type { KtSelectSize } from './components/forms/kt-select/kt-select.js';
export { KtTextarea } from './components/forms/kt-textarea/kt-textarea.js';
export { KtSlider } from './components/forms/kt-slider/kt-slider.js';
export { KtNumberInput } from './components/forms/kt-number-input/kt-number-input.js';
export { KtTimeInput } from './components/forms/kt-time-input/kt-time-input.js';
export type { KtHourCycle } from './components/forms/kt-time-input/kt-time-input.js';
export { KtToggle } from './components/forms/kt-toggle/kt-toggle.js';
export type { KtToggleSize } from './components/forms/kt-toggle/kt-toggle.js';
export { KtRating } from './components/forms/kt-rating/kt-rating.js';
export type { KtRatingSize } from './components/forms/kt-rating/kt-rating.js';

// === NAVIGATION ===
export { KtBreadcrumb } from './components/navigation/kt-breadcrumb/kt-breadcrumb.js';
export type { KtBreadcrumbItem } from './components/navigation/kt-breadcrumb/kt-breadcrumb.js';
export { KtPageHeader } from './components/navigation/kt-page-header/kt-page-header.js';
export { KtSegmentedControl } from './components/navigation/kt-segmented-control/kt-segmented-control.js';
export type {
  KtSegmentedOption,
  KtSegmentedSize,
} from './components/navigation/kt-segmented-control/kt-segmented-control.js';
export { KtSubMenuNavigation } from './components/navigation/kt-sub-menu-navigation/kt-sub-menu-navigation.js';
export { KtBottomNav } from './components/navigation/kt-bottom-nav/kt-bottom-nav.js';
export { KtTabs } from './components/navigation/kt-tabs/kt-tabs.js';
export { KtSteps } from './components/navigation/kt-steps/kt-steps.js';
export type { KtStep, KtStepsOrientation } from './components/navigation/kt-steps/kt-steps.js';
export type { KtTab } from './components/navigation/kt-tabs/kt-tabs.js';
export { KtHeader } from './components/navigation/kt-header/kt-header.js';
export { KtPromptInput } from './components/forms/kt-prompt-input/kt-prompt-input.js';
export type {
  KtPromptInputSubmitOn,
  KtPromptSubmitDetail,
} from './components/forms/kt-prompt-input/kt-prompt-input.js';
export { KtChatMessage } from './components/data/kt-chat-message/kt-chat-message.js';
export type { KtChatMessageFrom } from './components/data/kt-chat-message/kt-chat-message.js';
export { KtAppShell } from './components/navigation/kt-app-shell/kt-app-shell.js';
export { KtDescriptionList } from './components/data/kt-description-list/kt-description-list.js';
export type {
  KtDescriptionItem,
  KtDescriptionListLayout,
} from './components/data/kt-description-list/kt-description-list.js';
export { KtAvatarGroup } from './components/core/kt-avatar-group/kt-avatar-group.js';
export type { KtAvatarGroupPerson } from './components/core/kt-avatar-group/kt-avatar-group.js';
export { KtCopyButton } from './components/core/kt-copy-button/kt-copy-button.js';
export { KtOtpInput } from './components/forms/kt-otp-input/kt-otp-input.js';
export type { KtOtpInputType } from './components/forms/kt-otp-input/kt-otp-input.js';
export { KtAccordion } from './components/overlays/kt-accordion/kt-accordion.js';
export { KtUserMenu } from './components/navigation/kt-user-menu/kt-user-menu.js';
export type { KtUserMenuItem } from './components/navigation/kt-user-menu/kt-user-menu.js';
export { KtTree } from './components/data/kt-tree/kt-tree.js';
export type { KtTreeItem } from './components/data/kt-tree/kt-tree.js';
export { KtColorPicker } from './components/forms/kt-color-picker/kt-color-picker.js';
export type { KtColorSwatch } from './components/forms/kt-color-picker/kt-color-picker.js';
export { KtTour } from './components/overlays/kt-tour/kt-tour.js';
export type { KtTourStep } from './components/overlays/kt-tour/kt-tour.js';
export { KtAuthForm } from './components/blocks/kt-auth-form/kt-auth-form.js';
export type {
  KtAuthMode,
  KtAuthProvider,
  KtAuthSubmitDetail,
  KtAuthTexts,
} from './components/blocks/kt-auth-form/kt-auth-form.js';
export { KtErrorPage } from './components/blocks/kt-error-page/kt-error-page.js';
export type {
  KtErrorPageKind,
  KtErrorPageTexts,
} from './components/blocks/kt-error-page/kt-error-page.js';
export { KtHero } from './components/blocks/kt-hero/kt-hero.js';
export type { KtHeroLayout } from './components/blocks/kt-hero/kt-hero.js';
export { KtFeatureGrid } from './components/blocks/kt-feature-grid/kt-feature-grid.js';
export type {
  KtFeature,
  KtFeatureGridVariant,
} from './components/blocks/kt-feature-grid/kt-feature-grid.js';
export { KtCta } from './components/blocks/kt-cta/kt-cta.js';
export type { KtCtaLayout, KtCtaVariant } from './components/blocks/kt-cta/kt-cta.js';
export { KtPricingTable } from './components/blocks/kt-pricing-table/kt-pricing-table.js';
export type {
  KtBilling,
  KtPlan,
  KtPlanPrice,
  KtPricingTableTexts,
} from './components/blocks/kt-pricing-table/kt-pricing-table.js';
export { KtTestimonials } from './components/blocks/kt-testimonials/kt-testimonials.js';
export type {
  KtTestimonial,
  KtTestimonialsLayout,
} from './components/blocks/kt-testimonials/kt-testimonials.js';
export { KtLogoCloud } from './components/blocks/kt-logo-cloud/kt-logo-cloud.js';
export { KtFaq } from './components/blocks/kt-faq/kt-faq.js';
export type { KtFaqItem, KtFaqLayout } from './components/blocks/kt-faq/kt-faq.js';
export { KtPostGrid } from './components/blocks/kt-post-grid/kt-post-grid.js';
export type { KtPost, KtPostGridLayout } from './components/blocks/kt-post-grid/kt-post-grid.js';
export { KtBlogPost } from './components/blocks/kt-blog-post/kt-blog-post.js';
export type { KtBlogPostTexts } from './components/blocks/kt-blog-post/kt-blog-post.js';
export { KtNewsletter } from './components/blocks/kt-newsletter/kt-newsletter.js';
export type {
  KtNewsletterLayout,
  KtNewsletterTexts,
  KtNewsletterVariant,
  KtSubscribeDetail,
} from './components/blocks/kt-newsletter/kt-newsletter.js';
export { KtSettingsSection } from './components/blocks/kt-settings-section/kt-settings-section.js';
export type { KtSettingsSectionLayout } from './components/blocks/kt-settings-section/kt-settings-section.js';
export { KtEmptyPage } from './components/blocks/kt-empty-page/kt-empty-page.js';
export type {
  KtEmptyPageTexts,
  KtFirstStep,
} from './components/blocks/kt-empty-page/kt-empty-page.js';
export { KtFooter } from './components/navigation/kt-footer/kt-footer.js';
export type {
  KtFooterColumn,
  KtFooterLink,
  KtFooterVariant,
} from './components/navigation/kt-footer/kt-footer.js';
export type {
  KtNavItem,
  KtNavSection,
} from './components/navigation/kt-sub-menu-navigation/kt-sub-menu-navigation.js';
export { KtToggleButton } from './components/navigation/kt-toggle-button/kt-toggle-button.js';
export type {
  KtToggleButtonSize,
  KtToggleButtonVariant,
} from './components/navigation/kt-toggle-button/kt-toggle-button.js';
export { KtToggleButtonGroup } from './components/navigation/kt-toggle-button-group/kt-toggle-button-group.js';

// === FEEDBACK ===
export { KtAlert } from './components/feedback/kt-alert/kt-alert.js';
export type { KtAlertVariant } from './components/feedback/kt-alert/kt-alert.js';
export { KtEmptyState } from './components/feedback/kt-empty-state/kt-empty-state.js';
export { KtProgressBar } from './components/feedback/kt-progress-bar/kt-progress-bar.js';
export type {
  KtProgressSize,
  KtProgressVariant,
} from './components/feedback/kt-progress-bar/kt-progress-bar.js';
export { KtSkeleton } from './components/feedback/kt-skeleton/kt-skeleton.js';
export type { KtSkeletonVariant } from './components/feedback/kt-skeleton/kt-skeleton.js';
export { KtToast } from './components/feedback/kt-toast/kt-toast.js';
export type { KtToastVariant } from './components/feedback/kt-toast/kt-toast.js';
export { KtToastContainer } from './components/feedback/kt-toast-container/kt-toast-container.js';
export type {
  KtToastOptions,
  KtToastPosition,
} from './components/feedback/kt-toast-container/kt-toast-container.js';
export { toaster } from './components/feedback/kt-toast-container/toaster.js';
export { KtTooltip } from './components/feedback/kt-tooltip/kt-tooltip.js';
export type { KtTooltipPlacement } from './components/feedback/kt-tooltip/kt-tooltip.js';

// === OVERLAYS ===
export { KtCollapsible } from './components/overlays/kt-collapsible/kt-collapsible.js';
export { KtConfirmDialog } from './components/overlays/kt-confirm-dialog/kt-confirm-dialog.js';
export type { KtConfirmVariant } from './components/overlays/kt-confirm-dialog/kt-confirm-dialog.js';
export { KtDropdown } from './components/overlays/kt-dropdown/kt-dropdown.js';
export type {
  KtDropdownAlign,
  KtDropdownPlacement,
} from './components/overlays/kt-dropdown/kt-dropdown.js';
export { KtModal } from './components/overlays/kt-modal/kt-modal.js';
export { KtCommandPalette } from './components/overlays/kt-command-palette/kt-command-palette.js';
export type { KtCommand } from './components/overlays/kt-command-palette/kt-command-palette.js';
export type { KtModalSize } from './components/overlays/kt-modal/kt-modal.js';
export { KtSidePanel } from './components/overlays/kt-side-panel/kt-side-panel.js';

// === DATA ===
export { KtChart } from './components/data/kt-chart/kt-chart.js';
export { KtCarousel } from './components/data/kt-carousel/kt-carousel.js';
export type {
  KtChartType,
  KtMark,
  KtPoint,
  KtSeries,
} from './components/data/kt-chart/kt-chart.js';
export { KtMeter } from './components/data/kt-meter/kt-meter.js';
export type { KtMeterSegment } from './components/data/kt-meter/kt-meter.js';
export { KtPagination } from './components/data/kt-pagination/kt-pagination.js';
export { KtStat } from './components/data/kt-stat/kt-stat.js';
export type { KtStatTrend } from './components/data/kt-stat/kt-stat.js';
export { KtTable } from './components/data/kt-table/kt-table.js';
export type {
  KtCellRenderer,
  KtSortDirection,
  KtSortState,
  KtTableColumn,
  KtTableRow,
} from './components/data/kt-table/kt-table.js';
export { KtTimeline, KtTimelineItem } from './components/data/kt-timeline/kt-timeline.js';
export type { KtTimelineVariant } from './components/data/kt-timeline/kt-timeline.js';

// === SHARED TYPES ===
export type { KtOption } from './internal/listbox.js';
export type { KtCountry } from './internal/countries.js';

// === ICONS ===
export { getIcon, registerIcon, registerIcons, registeredIcons } from './icons/registry.js';
export type { IconNode } from './icons/registry.js';

// === STRINGS ===
export {
  defaultStrings,
  resetStrings,
  setStrings,
  strings as getStrings,
  type KtStrings,
} from './internal/strings.js';

// === ACCENT COLOUR ===
export {
  accentPalette,
  accentProperties,
  contrastRatio,
  KT_ACCENTS,
  KT_DEFAULT_ACCENT,
  parseColor,
  setAccent,
} from './theme/accent.js';
export type { KtAccentPalette, KtRgb } from './theme/accent.js';
export {
  KT_DEFAULT_APPEARANCE,
  KT_DENSITIES,
  KT_FONTS,
  KT_RADII,
  KT_TEXT_SIZES,
  KT_THEMES,
  readAppearance,
  setAppearance,
} from './theme/appearance.js';
export type {
  KtAppearance,
  KtDensity,
  KtFont,
  KtRadius,
  KtTextSize,
  KtTheme,
} from './theme/appearance.js';

// === INTERNALS worth exposing ===
export { KtElement, defineElement } from './internal/kt-element.js';
