/**
 * React wrappers for the Kanto elements — for React 18.
 *
 * React 18 sets every prop as a string attribute and cannot listen for custom
 * events, so each element is wrapped with `@lit/react`: props become
 * properties, `onKtChange` listens for `kt-change`, refs are typed as the
 * element. `@lit/react` is an optional peer dependency — a React 18 project
 * installs it alongside kanto-ds:
 *
 *     npm install kanto-ds @lit/react
 *
 *     import { KtButton, KtInput } from 'kanto-ds/react';
 *     import 'kanto-ds/styles.css';
 *
 *     <KtInput placeholder="Search" onKtChange={(e) => setQuery(e.detail.value)} />
 *
 * React 19 needs none of this: it renders the `kt-*` tags directly, and
 * `kanto-ds/react/jsx` types them.
 */
import * as React from 'react';
import { createComponent, type EventName } from '@lit/react';
import type { KtOption } from '../internal/listbox.js';
import type {
  KtBreadcrumbItem,
  KtSegmentedOption,
  KtSplitButtonItem,
  KtTab,
  KtTableRow,
} from '../index.js';
import type { KtCommand } from '../internal/command-search.js';
import type { KtUserMenuItem } from '../components/navigation/kt-user-menu/kt-user-menu.js';
import type { KtTreeItem } from '../components/data/kt-tree/kt-tree.js';
import type {
  KtAuthMode,
  KtAuthSubmitDetail,
} from '../components/blocks/kt-auth-form/kt-auth-form.js';
import type { KtSubscribeDetail } from '../components/blocks/kt-newsletter/kt-newsletter.js';
import type { KtBilling } from '../components/blocks/kt-pricing-table/kt-pricing-table.js';
import type { KtPromptSubmitDetail } from '../components/forms/kt-prompt-input/kt-prompt-input.js';

import { KtAvatar as KtAvatarElement } from '../components/core/kt-avatar/kt-avatar.js';
import { KtBadge as KtBadgeElement } from '../components/core/kt-badge/kt-badge.js';
import { KtButton as KtButtonElement } from '../components/core/kt-button/kt-button.js';
import { KtSplitButton as KtSplitButtonElement } from '../components/core/kt-split-button/kt-split-button.js';
import { KtCard as KtCardElement } from '../components/core/kt-card/kt-card.js';
import { KtCode as KtCodeElement } from '../components/core/kt-code/kt-code.js';
import { KtIcon as KtIconElement } from '../components/core/kt-icon/kt-icon.js';
import { KtKbd as KtKbdElement } from '../components/core/kt-kbd/kt-kbd.js';
import { KtCheckbox as KtCheckboxElement } from '../components/forms/kt-checkbox/kt-checkbox.js';
import { KtCalendar as KtCalendarElement } from '../components/forms/kt-calendar/kt-calendar.js';
import { KtDateInput as KtDateInputElement } from '../components/forms/kt-date-input/kt-date-input.js';
import { KtDatePicker as KtDatePickerElement } from '../components/forms/kt-date-picker/kt-date-picker.js';
import { KtDragDrop as KtDragDropElement } from '../components/forms/kt-drag-drop/kt-drag-drop.js';
import { KtForm as KtFormElement } from '../components/forms/kt-form/kt-form.js';
import { KtInput as KtInputElement } from '../components/forms/kt-input/kt-input.js';
import { KtInputMenu as KtInputMenuElement } from '../components/forms/kt-input-menu/kt-input-menu.js';
import { KtMultiSelect as KtMultiSelectElement } from '../components/forms/kt-multi-select/kt-multi-select.js';
import { KtLabelInput as KtLabelInputElement } from '../components/forms/kt-label-input/kt-label-input.js';
import {
  KtRadio as KtRadioElement,
  KtRadioGroup as KtRadioGroupElement,
} from '../components/forms/kt-radio-group/kt-radio-group.js';
import { KtSelect as KtSelectElement } from '../components/forms/kt-select/kt-select.js';
import { KtSteps as KtStepsElement } from '../components/navigation/kt-steps/kt-steps.js';
import { KtNumberInput as KtNumberInputElement } from '../components/forms/kt-number-input/kt-number-input.js';
import { KtSlider as KtSliderElement } from '../components/forms/kt-slider/kt-slider.js';
import { KtRating as KtRatingElement } from '../components/forms/kt-rating/kt-rating.js';
import { KtTextarea as KtTextareaElement } from '../components/forms/kt-textarea/kt-textarea.js';
import { KtTimeInput as KtTimeInputElement } from '../components/forms/kt-time-input/kt-time-input.js';
import { KtToggle as KtToggleElement } from '../components/forms/kt-toggle/kt-toggle.js';
import { KtBreadcrumb as KtBreadcrumbElement } from '../components/navigation/kt-breadcrumb/kt-breadcrumb.js';
import { KtPageHeader as KtPageHeaderElement } from '../components/navigation/kt-page-header/kt-page-header.js';
import { KtSegmentedControl as KtSegmentedControlElement } from '../components/navigation/kt-segmented-control/kt-segmented-control.js';
import { KtSubMenuNavigation as KtSubMenuNavigationElement } from '../components/navigation/kt-sub-menu-navigation/kt-sub-menu-navigation.js';
import { KtBottomNav as KtBottomNavElement } from '../components/navigation/kt-bottom-nav/kt-bottom-nav.js';
import { KtTabs as KtTabsElement } from '../components/navigation/kt-tabs/kt-tabs.js';
import { KtHeader as KtHeaderElement } from '../components/navigation/kt-header/kt-header.js';
import { KtFooter as KtFooterElement } from '../components/navigation/kt-footer/kt-footer.js';
import { KtToggleButton as KtToggleButtonElement } from '../components/navigation/kt-toggle-button/kt-toggle-button.js';
import { KtToggleButtonGroup as KtToggleButtonGroupElement } from '../components/navigation/kt-toggle-button-group/kt-toggle-button-group.js';
import { KtAlert as KtAlertElement } from '../components/feedback/kt-alert/kt-alert.js';
import { KtEmptyState as KtEmptyStateElement } from '../components/feedback/kt-empty-state/kt-empty-state.js';
import { KtProgressBar as KtProgressBarElement } from '../components/feedback/kt-progress-bar/kt-progress-bar.js';
import { KtSkeleton as KtSkeletonElement } from '../components/feedback/kt-skeleton/kt-skeleton.js';
import { KtToast as KtToastElement } from '../components/feedback/kt-toast/kt-toast.js';
import { KtToastContainer as KtToastContainerElement } from '../components/feedback/kt-toast-container/kt-toast-container.js';
import { KtTooltip as KtTooltipElement } from '../components/feedback/kt-tooltip/kt-tooltip.js';
import { KtCollapsible as KtCollapsibleElement } from '../components/overlays/kt-collapsible/kt-collapsible.js';
import { KtConfirmDialog as KtConfirmDialogElement } from '../components/overlays/kt-confirm-dialog/kt-confirm-dialog.js';
import { KtDropdown as KtDropdownElement } from '../components/overlays/kt-dropdown/kt-dropdown.js';
import { KtCommandPalette as KtCommandPaletteElement } from '../components/overlays/kt-command-palette/kt-command-palette.js';
import { KtModal as KtModalElement } from '../components/overlays/kt-modal/kt-modal.js';
import { KtSidePanel as KtSidePanelElement } from '../components/overlays/kt-side-panel/kt-side-panel.js';
import { KtChart as KtChartElement } from '../components/data/kt-chart/kt-chart.js';
import { KtCarousel as KtCarouselElement } from '../components/data/kt-carousel/kt-carousel.js';
import { KtMeter as KtMeterElement } from '../components/data/kt-meter/kt-meter.js';
import { KtPagination as KtPaginationElement } from '../components/data/kt-pagination/kt-pagination.js';
import { KtStat as KtStatElement } from '../components/data/kt-stat/kt-stat.js';
import { KtTable as KtTableElement } from '../components/data/kt-table/kt-table.js';
import { KtPromptInput as KtPromptInputElement } from '../components/forms/kt-prompt-input/kt-prompt-input.js';
import { KtChatMessage as KtChatMessageElement } from '../components/data/kt-chat-message/kt-chat-message.js';
import { KtAppShell as KtAppShellElement } from '../components/navigation/kt-app-shell/kt-app-shell.js';
import { KtDescriptionList as KtDescriptionListElement } from '../components/data/kt-description-list/kt-description-list.js';
import { KtAvatarGroup as KtAvatarGroupElement } from '../components/core/kt-avatar-group/kt-avatar-group.js';
import { KtCopyButton as KtCopyButtonElement } from '../components/core/kt-copy-button/kt-copy-button.js';
import { KtOtpInput as KtOtpInputElement } from '../components/forms/kt-otp-input/kt-otp-input.js';
import { KtAccordion as KtAccordionElement } from '../components/overlays/kt-accordion/kt-accordion.js';
import { KtUserMenu as KtUserMenuElement } from '../components/navigation/kt-user-menu/kt-user-menu.js';
import { KtTree as KtTreeElement } from '../components/data/kt-tree/kt-tree.js';
import { KtColorPicker as KtColorPickerElement } from '../components/forms/kt-color-picker/kt-color-picker.js';
import { KtTour as KtTourElement } from '../components/overlays/kt-tour/kt-tour.js';
import { KtAuthForm as KtAuthFormElement } from '../components/blocks/kt-auth-form/kt-auth-form.js';
import { KtErrorPage as KtErrorPageElement } from '../components/blocks/kt-error-page/kt-error-page.js';
import { KtHero as KtHeroElement } from '../components/blocks/kt-hero/kt-hero.js';
import { KtFeatureGrid as KtFeatureGridElement } from '../components/blocks/kt-feature-grid/kt-feature-grid.js';
import { KtCta as KtCtaElement } from '../components/blocks/kt-cta/kt-cta.js';
import { KtPricingTable as KtPricingTableElement } from '../components/blocks/kt-pricing-table/kt-pricing-table.js';
import { KtTestimonials as KtTestimonialsElement } from '../components/blocks/kt-testimonials/kt-testimonials.js';
import { KtLogoCloud as KtLogoCloudElement } from '../components/blocks/kt-logo-cloud/kt-logo-cloud.js';
import { KtFaq as KtFaqElement } from '../components/blocks/kt-faq/kt-faq.js';
import { KtPostGrid as KtPostGridElement } from '../components/blocks/kt-post-grid/kt-post-grid.js';
import { KtBlogPost as KtBlogPostElement } from '../components/blocks/kt-blog-post/kt-blog-post.js';
import { KtNewsletter as KtNewsletterElement } from '../components/blocks/kt-newsletter/kt-newsletter.js';
import { KtSettingsSection as KtSettingsSectionElement } from '../components/blocks/kt-settings-section/kt-settings-section.js';
import { KtEmptyPage as KtEmptyPageElement } from '../components/blocks/kt-empty-page/kt-empty-page.js';
import {
  KtTimeline as KtTimelineElement,
  KtTimelineItem as KtTimelineItemElement,
} from '../components/data/kt-timeline/kt-timeline.js';

/** Narrows an event name to the detail its element actually dispatches. */
type Kt<T> = EventName<CustomEvent<T>>;

// === CORE ===
export const KtAvatar = createComponent({
  tagName: 'kt-avatar',
  elementClass: KtAvatarElement,
  react: React,
});

export const KtBadge = createComponent({
  tagName: 'kt-badge',
  elementClass: KtBadgeElement,
  react: React,
  events: {
    onKtBadgeClick: 'kt-badge-click' as Kt<never>,
    onKtRemove: 'kt-remove' as Kt<never>,
  },
});

export const KtButton = createComponent({
  tagName: 'kt-button',
  elementClass: KtButtonElement,
  react: React,
});

export const KtSplitButton = createComponent({
  tagName: 'kt-split-button',
  elementClass: KtSplitButtonElement,
  react: React,
  events: {
    onKtSelect: 'kt-select' as Kt<{ value: string | number; item: KtSplitButtonItem }>,
    onKtOpen: 'kt-open' as Kt<never>,
    onKtClose: 'kt-close' as Kt<never>,
  },
});

export const KtCard = createComponent({
  tagName: 'kt-card',
  elementClass: KtCardElement,
  react: React,
  events: { onKtCardClick: 'kt-card-click' as Kt<never> },
});

export const KtCode = createComponent({
  tagName: 'kt-code',
  elementClass: KtCodeElement,
  react: React,
  events: { onKtCopy: 'kt-copy' as Kt<{ code: string }> },
});

export const KtIcon = createComponent({
  tagName: 'kt-icon',
  elementClass: KtIconElement,
  react: React,
});

export const KtKbd = createComponent({
  tagName: 'kt-kbd',
  elementClass: KtKbdElement,
  react: React,
});

// === FORMS ===
export const KtForm = createComponent({
  tagName: 'kt-form',
  elementClass: KtFormElement,
  react: React,
});

export const KtInput = createComponent({
  tagName: 'kt-input',
  elementClass: KtInputElement,
  react: React,
  events: {
    onKtInput: 'kt-input' as Kt<{ value: string }>,
    onKtChange: 'kt-change' as Kt<{ value: string }>,
    onKtClear: 'kt-clear' as Kt<never>,
    onKtCountryChange: 'kt-country-change' as Kt<{ country: string; dialCode: string }>,
  },
});

export const KtSteps = createComponent({
  tagName: 'kt-steps',
  elementClass: KtStepsElement,
  react: React,
  events: { onKtChange: 'kt-change' as Kt<{ id: string }> },
});

export const KtNumberInput = createComponent({
  tagName: 'kt-number-input',
  elementClass: KtNumberInputElement,
  react: React,
  events: { onKtChange: 'kt-change' as Kt<{ value: number | null }> },
});

export const KtSlider = createComponent({
  tagName: 'kt-slider',
  elementClass: KtSliderElement,
  react: React,
  events: {
    onKtInput: 'kt-input' as Kt<{ value: string }>,
    onKtChange: 'kt-change' as Kt<{ value: string }>,
  },
});

export const KtTextarea = createComponent({
  tagName: 'kt-textarea',
  elementClass: KtTextareaElement,
  react: React,
  events: {
    onKtInput: 'kt-input' as Kt<{ value: string }>,
    onKtChange: 'kt-change' as Kt<{ value: string }>,
  },
});

export const KtLabelInput = createComponent({
  tagName: 'kt-label-input',
  elementClass: KtLabelInputElement,
  react: React,
});

export const KtToggle = createComponent({
  tagName: 'kt-toggle',
  elementClass: KtToggleElement,
  react: React,
  events: { onKtChange: 'kt-change' as Kt<{ checked: boolean }> },
});

export const KtRating = createComponent({
  tagName: 'kt-rating',
  elementClass: KtRatingElement,
  react: React,
  events: { onKtChange: 'kt-change' as Kt<{ value: number }> },
});

export const KtCalendar = createComponent({
  tagName: 'kt-calendar',
  elementClass: KtCalendarElement,
  react: React,
  events: { onKtChange: 'kt-change' as Kt<{ value: string }> },
});

export const KtDateInput = createComponent({
  tagName: 'kt-date-input',
  elementClass: KtDateInputElement,
  react: React,
  events: { onKtChange: 'kt-change' as Kt<{ value: string | null }> },
});

export const KtTimeInput = createComponent({
  tagName: 'kt-time-input',
  elementClass: KtTimeInputElement,
  react: React,
  events: { onKtChange: 'kt-change' as Kt<{ value: string | null }> },
});

export const KtDatePicker = createComponent({
  tagName: 'kt-date-picker',
  elementClass: KtDatePickerElement,
  react: React,
  events: { onKtChange: 'kt-change' as Kt<{ value: string | null }> },
});

export const KtCheckbox = createComponent({
  tagName: 'kt-checkbox',
  elementClass: KtCheckboxElement,
  react: React,
  events: { onKtChange: 'kt-change' as Kt<{ checked: boolean }> },
});

export const KtRadioGroup = createComponent({
  tagName: 'kt-radio-group',
  elementClass: KtRadioGroupElement,
  react: React,
  events: { onKtChange: 'kt-change' as Kt<{ value: string | null }> },
});

export const KtRadio = createComponent({
  tagName: 'kt-radio',
  elementClass: KtRadioElement,
  react: React,
});

export const KtSelect = createComponent({
  tagName: 'kt-select',
  elementClass: KtSelectElement,
  react: React,
  events: { onKtChange: 'kt-change' as Kt<{ value: string | number | null }> },
});

export const KtInputMenu = createComponent({
  tagName: 'kt-input-menu',
  elementClass: KtInputMenuElement,
  react: React,
  events: {
    onKtChange: 'kt-change' as Kt<{ value: string | number | null; option: KtOption | null }>,
    onKtFilter: 'kt-filter' as Kt<{ query: string }>,
  },
});

export const KtMultiSelect = createComponent({
  tagName: 'kt-multi-select',
  elementClass: KtMultiSelectElement,
  react: React,
  events: {
    onKtChange: 'kt-change' as Kt<{ value: (string | number)[]; options: KtOption[] }>,
    onKtFilter: 'kt-filter' as Kt<{ query: string }>,
  },
});

export const KtDragDrop = createComponent({
  tagName: 'kt-drag-drop',
  elementClass: KtDragDropElement,
  react: React,
  events: {
    onKtFilesChange: 'kt-files-change' as Kt<{ files: File[] }>,
    onKtFilesRejected: 'kt-files-rejected' as Kt<{ files: File[]; reason: 'type' | 'size' }>,
  },
});

// === NAVIGATION ===
export const KtBreadcrumb = createComponent({
  tagName: 'kt-breadcrumb',
  elementClass: KtBreadcrumbElement,
  react: React,
  events: { onKtNavigate: 'kt-navigate' as Kt<{ item: KtBreadcrumbItem; index: number }> },
});

export const KtSubMenuNavigation = createComponent({
  tagName: 'kt-sub-menu-navigation',
  elementClass: KtSubMenuNavigationElement,
  react: React,
  events: { onKtNavigate: 'kt-navigate' as Kt<unknown> },
});

export const KtBottomNav = createComponent({
  tagName: 'kt-bottom-nav',
  elementClass: KtBottomNavElement,
  react: React,
  events: { onKtNavigate: 'kt-navigate' as Kt<unknown> },
});

export const KtPageHeader = createComponent({
  tagName: 'kt-page-header',
  elementClass: KtPageHeaderElement,
  react: React,
});

export const KtSegmentedControl = createComponent({
  tagName: 'kt-segmented-control',
  elementClass: KtSegmentedControlElement,
  react: React,
  events: { onKtChange: 'kt-change' as Kt<{ value: string | number; option: KtSegmentedOption }> },
});

export const KtTabs = createComponent({
  tagName: 'kt-tabs',
  elementClass: KtTabsElement,
  react: React,
  events: { onKtChange: 'kt-change' as Kt<{ value: string | number; tab: KtTab }> },
});

export const KtFooter = createComponent({
  tagName: 'kt-footer',
  elementClass: KtFooterElement,
  react: React,
});

export const KtHeader = createComponent({
  tagName: 'kt-header',
  elementClass: KtHeaderElement,
  react: React,
  events: { onKtMenuToggle: 'kt-menu-toggle' as Kt<{ open: boolean }> },
});

export const KtToggleButton = createComponent({
  tagName: 'kt-toggle-button',
  elementClass: KtToggleButtonElement,
  react: React,
  events: { onKtChange: 'kt-change' as Kt<{ selected: boolean; value: string }> },
});

export const KtToggleButtonGroup = createComponent({
  tagName: 'kt-toggle-button-group',
  elementClass: KtToggleButtonGroupElement,
  react: React,
  events: { onKtChange: 'kt-change' as Kt<{ value: string | string[] | null }> },
});

// === FEEDBACK ===
export const KtAlert = createComponent({
  tagName: 'kt-alert',
  elementClass: KtAlertElement,
  react: React,
  events: { onKtClose: 'kt-close' as Kt<never> },
});

export const KtEmptyState = createComponent({
  tagName: 'kt-empty-state',
  elementClass: KtEmptyStateElement,
  react: React,
});

export const KtProgressBar = createComponent({
  tagName: 'kt-progress-bar',
  elementClass: KtProgressBarElement,
  react: React,
});

export const KtSkeleton = createComponent({
  tagName: 'kt-skeleton',
  elementClass: KtSkeletonElement,
  react: React,
});

export const KtTooltip = createComponent({
  tagName: 'kt-tooltip',
  elementClass: KtTooltipElement,
  react: React,
});

export const KtToast = createComponent({
  tagName: 'kt-toast',
  elementClass: KtToastElement,
  react: React,
  events: { onKtToastClose: 'kt-toast-close' as Kt<never> },
});

export const KtToastContainer = createComponent({
  tagName: 'kt-toast-container',
  elementClass: KtToastContainerElement,
  react: React,
});

// === OVERLAYS ===
export const KtCollapsible = createComponent({
  tagName: 'kt-collapsible',
  elementClass: KtCollapsibleElement,
  react: React,
  events: { onKtToggle: 'kt-toggle' as Kt<{ open: boolean }> },
});

export const KtDropdown = createComponent({
  tagName: 'kt-dropdown',
  elementClass: KtDropdownElement,
  react: React,
  events: {
    onKtSelect: 'kt-select' as Kt<{ value: string | number; option: KtOption }>,
    onKtOpen: 'kt-open' as Kt<never>,
    onKtClose: 'kt-close' as Kt<never>,
  },
});

export const KtCommandPalette = createComponent({
  tagName: 'kt-command-palette',
  elementClass: KtCommandPaletteElement,
  react: React,
  events: {
    onKtSelect: 'kt-select' as Kt<{ id: string; command: KtCommand }>,
    onKtOpen: 'kt-open' as Kt<never>,
    onKtClose: 'kt-close' as Kt<never>,
  },
});

export const KtModal = createComponent({
  tagName: 'kt-modal',
  elementClass: KtModalElement,
  react: React,
  events: { onKtClose: 'kt-close' as Kt<never> },
});

export const KtSidePanel = createComponent({
  tagName: 'kt-side-panel',
  elementClass: KtSidePanelElement,
  react: React,
  events: { onKtClose: 'kt-close' as Kt<never> },
});

export const KtConfirmDialog = createComponent({
  tagName: 'kt-confirm-dialog',
  elementClass: KtConfirmDialogElement,
  react: React,
  events: {
    onKtConfirm: 'kt-confirm' as Kt<never>,
    onKtCancel: 'kt-cancel' as Kt<never>,
  },
});

// === DATA ===
export const KtChart = createComponent({
  tagName: 'kt-chart',
  elementClass: KtChartElement,
  react: React,
  events: {
    onKtPointHover: 'kt-point-hover' as Kt<{ index: number; series: number }>,
    onKtSeriesToggle: 'kt-series-toggle' as Kt<{ series: number; hidden: boolean }>,
  },
});

export const KtCarousel = createComponent({
  tagName: 'kt-carousel',
  elementClass: KtCarouselElement,
  react: React,
  events: { onKtSlideChange: 'kt-slide-change' as Kt<{ index: number }> },
});

export const KtTable = createComponent({
  tagName: 'kt-table',
  elementClass: KtTableElement,
  react: React,
  events: {
    onKtSortChange: 'kt-sort-change' as Kt<{
      key: string | null;
      direction: 'asc' | 'desc' | null;
    }>,
    onKtSelectionChange: 'kt-selection-change' as Kt<{ selected: unknown[]; rows: KtTableRow[] }>,
    onKtRowClick: 'kt-row-click' as Kt<{ row: KtTableRow; index: number }>,
    onKtPageChange: 'kt-page-change' as Kt<{ page: number }>,
  },
});

export const KtMeter = createComponent({
  tagName: 'kt-meter',
  elementClass: KtMeterElement,
  react: React,
});

export const KtPagination = createComponent({
  tagName: 'kt-pagination',
  elementClass: KtPaginationElement,
  react: React,
  events: { onKtPageChange: 'kt-page-change' as Kt<{ page: number }> },
});

// The imperative toaster needs no wrapper.
export { toaster } from '../components/feedback/kt-toast-container/toaster.js';

export const KtStat = createComponent({
  tagName: 'kt-stat',
  elementClass: KtStatElement,
  react: React,
});

export const KtTimeline = createComponent({
  tagName: 'kt-timeline',
  elementClass: KtTimelineElement,
  react: React,
});

export const KtTimelineItem = createComponent({
  tagName: 'kt-timeline-item',
  elementClass: KtTimelineItemElement,
  react: React,
});

export const KtPromptInput = createComponent({
  tagName: 'kt-prompt-input',
  elementClass: KtPromptInputElement,
  react: React,
  events: {
    onKtInput: 'kt-input' as Kt<{ value: string }>,
    onKtSubmit: 'kt-submit' as Kt<KtPromptSubmitDetail>,
  },
});

export const KtChatMessage = createComponent({
  tagName: 'kt-chat-message',
  elementClass: KtChatMessageElement,
  react: React,
});

export const KtAppShell = createComponent({
  tagName: 'kt-app-shell',
  elementClass: KtAppShellElement,
  react: React,
  events: {
    onKtSidebarToggle: 'kt-sidebar-toggle' as Kt<{ open: boolean }>,
  },
});

export const KtDescriptionList = createComponent({
  tagName: 'kt-description-list',
  elementClass: KtDescriptionListElement,
  react: React,
});

export const KtAvatarGroup = createComponent({
  tagName: 'kt-avatar-group',
  elementClass: KtAvatarGroupElement,
  react: React,
});

export const KtCopyButton = createComponent({
  tagName: 'kt-copy-button',
  elementClass: KtCopyButtonElement,
  react: React,
  events: {
    onKtCopy: 'kt-copy' as Kt<{ value: string }>,
  },
});

export const KtOtpInput = createComponent({
  tagName: 'kt-otp-input',
  elementClass: KtOtpInputElement,
  react: React,
  events: {
    onKtChange: 'kt-change' as Kt<{ value: string }>,
    onKtComplete: 'kt-complete' as Kt<{ value: string }>,
  },
});

export const KtAccordion = createComponent({
  tagName: 'kt-accordion',
  elementClass: KtAccordionElement,
  react: React,
  events: {
    onKtChange: 'kt-change' as Kt<{ open: number[] }>,
  },
});

export const KtUserMenu = createComponent({
  tagName: 'kt-user-menu',
  elementClass: KtUserMenuElement,
  react: React,
  events: {
    onKtSelect: 'kt-select' as Kt<{ id: string; item: KtUserMenuItem }>,
    onKtOpen: 'kt-open' as Kt<never>,
    onKtClose: 'kt-close' as Kt<never>,
  },
});

export const KtTree = createComponent({
  tagName: 'kt-tree',
  elementClass: KtTreeElement,
  react: React,
  events: {
    onKtSelect: 'kt-select' as Kt<{ id: string; item: KtTreeItem }>,
    onKtToggle: 'kt-toggle' as Kt<{ id: string; expanded: boolean }>,
  },
});

export const KtColorPicker = createComponent({
  tagName: 'kt-color-picker',
  elementClass: KtColorPickerElement,
  react: React,
  events: {
    onKtChange: 'kt-change' as Kt<{ value: string }>,
  },
});

export const KtTour = createComponent({
  tagName: 'kt-tour',
  elementClass: KtTourElement,
  react: React,
  events: {
    onKtStep: 'kt-step' as Kt<{ index: number }>,
    onKtFinish: 'kt-finish' as Kt<never>,
    onKtClose: 'kt-close' as Kt<never>,
  },
});

export const KtAuthForm = createComponent({
  tagName: 'kt-auth-form',
  elementClass: KtAuthFormElement,
  react: React,
  events: {
    onKtSubmit: 'kt-submit' as Kt<KtAuthSubmitDetail>,
    onKtMode: 'kt-mode' as Kt<{ mode: KtAuthMode }>,
    onKtProvider: 'kt-provider' as Kt<{ id: string }>,
  },
});

export const KtErrorPage = createComponent({
  tagName: 'kt-error-page',
  elementClass: KtErrorPageElement,
  react: React,
  events: {
    onKtRetry: 'kt-retry' as Kt<never>,
  },
});

export const KtHero = createComponent({
  tagName: 'kt-hero',
  elementClass: KtHeroElement,
  react: React,
});

export const KtFeatureGrid = createComponent({
  tagName: 'kt-feature-grid',
  elementClass: KtFeatureGridElement,
  react: React,
});

export const KtCta = createComponent({
  tagName: 'kt-cta',
  elementClass: KtCtaElement,
  react: React,
});

export const KtPricingTable = createComponent({
  tagName: 'kt-pricing-table',
  elementClass: KtPricingTableElement,
  react: React,
  events: {
    onKtBilling: 'kt-billing' as Kt<{ billing: KtBilling }>,
    onKtPlan: 'kt-plan' as Kt<{ id: string; billing: KtBilling }>,
  },
});

export const KtTestimonials = createComponent({
  tagName: 'kt-testimonials',
  elementClass: KtTestimonialsElement,
  react: React,
});

export const KtLogoCloud = createComponent({
  tagName: 'kt-logo-cloud',
  elementClass: KtLogoCloudElement,
  react: React,
});

export const KtFaq = createComponent({
  tagName: 'kt-faq',
  elementClass: KtFaqElement,
  react: React,
});

export const KtPostGrid = createComponent({
  tagName: 'kt-post-grid',
  elementClass: KtPostGridElement,
  react: React,
});

export const KtBlogPost = createComponent({
  tagName: 'kt-blog-post',
  elementClass: KtBlogPostElement,
  react: React,
});

export const KtNewsletter = createComponent({
  tagName: 'kt-newsletter',
  elementClass: KtNewsletterElement,
  react: React,
  events: {
    onKtSubscribe: 'kt-subscribe' as Kt<KtSubscribeDetail>,
  },
});

export const KtSettingsSection = createComponent({
  tagName: 'kt-settings-section',
  elementClass: KtSettingsSectionElement,
  react: React,
});

export const KtEmptyPage = createComponent({
  tagName: 'kt-empty-page',
  elementClass: KtEmptyPageElement,
  react: React,
  events: {
    onKtStep: 'kt-step' as Kt<{ id: string }>,
  },
});
