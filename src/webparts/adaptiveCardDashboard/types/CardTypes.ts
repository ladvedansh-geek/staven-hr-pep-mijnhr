/**
 * Shared types for Adaptive Card system to avoid circular dependencies
 */

/**
 * Type for card types
 */
export type CardType = 'hrtips' | 'task' | 'calendar' | 'document' | 'chart' | 'countdown' | 'default';

/**
 * Interface for adaptive card data
 */
export interface IAdaptiveCardData {
  title?: string;
  description?: string;
  content?: string;
  imageUrl?: string;
  actionUrl?: string;
  actionText?: string;
  priority?: 'low' | 'medium' | 'high';
  category?: string;
  tags?: string[];
  metadata?: Record<string, unknown>;
}

/**
 * Type for card creation data
 */
export type CardCreationData = IAdaptiveCardData | undefined;

/**
 * Interface for adaptive card JSON structure
 */
export interface IAdaptiveCardJson {
  type: 'AdaptiveCard';
  version: string;
  body: IAdaptiveCardElement[];
  actions?: IAdaptiveCardAction[];
  selectAction?: IAdaptiveCardAction;
  $schema?: string;
}

/**
 * Interface for adaptive card elements
 */
export interface IAdaptiveCardElement {
  type: string;
  id?: string;
  spacing?: 'default' | 'none' | 'small' | 'medium' | 'large' | 'extraLarge' | 'padding';
  separator?: boolean;
  height?: 'auto' | 'stretch';
  [key: string]: unknown;
}

/**
 * Interface for adaptive card actions
 */
export interface IAdaptiveCardAction {
  type: string;
  id?: string;
  title?: string;
  iconUrl?: string;
  [key: string]: unknown;
}

/**
 * Interface for text block elements
 */
export interface ITextBlockElement extends IAdaptiveCardElement {
  type: 'TextBlock';
  text: string;
  size?: 'default' | 'small' | 'medium' | 'large' | 'extraLarge';
  weight?: 'default' | 'lighter' | 'bolder';
  color?: 'default' | 'dark' | 'light' | 'accent' | 'good' | 'warning' | 'attention';
  isSubtle?: boolean;
  maxLines?: number;
  wrap?: boolean;
  horizontalAlignment?: 'left' | 'center' | 'right';
}
