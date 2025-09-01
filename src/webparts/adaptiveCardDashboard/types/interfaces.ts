import { ACBase } from '../models/ACBase';

/**
 * Common interfaces and types for the Adaptive Card Dashboard
 */

/**
 * Interface for raw data input from external sources
 */
export interface IRawData {
  title?: string;
  description?: string;
  data?: Record<string, unknown>;
  source?: string;
  timestamp?: string;
  type?: string;
  id?: string;
  content?: string;
  metadata?: Record<string, unknown>;
}

/**
 * Interface for transformed data output
 */
export interface ITransformedData {
  title: string;
  description: string;
  data: Record<string, unknown>;
  timestamp: string;
  source: string;
  type: string;
  id: string;
}

/**
 * Interface for real-time updates
 */
export interface IRealTimeUpdate {
  id: string;
  type: 'create' | 'update' | 'delete';
  entityType: 'card' | 'data' | 'notification';
  payload: Record<string, unknown>;
  timestamp: string;
  source: string;
}

/**
 * Interface for validation schema
 */
export interface IValidationSchema {
  type: string;
  properties: Record<string, ISchemaProperty>;
  required?: string[];
  additionalProperties?: boolean;
}

/**
 * Interface for schema properties
 */
export interface ISchemaProperty {
  type: 'string' | 'number' | 'boolean' | 'object' | 'array';
  format?: string;
  minLength?: number;
  maxLength?: number;
  pattern?: string;
  items?: ISchemaProperty;
  properties?: Record<string, ISchemaProperty>;
}

/**
 * Interface for validation result
 */
export interface IValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

/**
 * Interface for user preferences
 */
export interface IUserPreferences {
  theme?: 'light' | 'dark' | 'auto';
  cardLayout?: 'grid' | 'list';
  defaultColumns?: number;
  enableNotifications?: boolean;
  autoRefresh?: boolean;
  refreshInterval?: number;
  preferredCardTypes?: string[];
  customSettings?: Record<string, unknown>;
  lastUpdated?: string;
}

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

/**
 * Interface for image elements
 */
export interface IImageElement extends IAdaptiveCardElement {
  type: 'Image';
  url: string;
  altText?: string;
  size?: 'auto' | 'stretch' | 'small' | 'medium' | 'large';
  style?: 'default' | 'person';
  horizontalAlignment?: 'left' | 'center' | 'right';
  width?: string;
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
 * Interface for open URL actions
 */
export interface IOpenUrlAction extends IAdaptiveCardAction {
  type: 'Action.OpenUrl';
  url: string;
}

/**
 * Interface for submit actions
 */
export interface ISubmitAction extends IAdaptiveCardAction {
  type: 'Action.Submit';
  data?: Record<string, unknown>;
}

/**
 * Type for card creation data
 */
export type CardCreationData = IAdaptiveCardData | undefined;

/**
 * Type for card types
 */
export type CardType = 'hrtips' | 'task' | 'calendar' | 'document' | 'default';

/**
 * Interface for card factory creation methods
 */
export interface ICardFactoryMethods {
  createCard(type: CardType, data?: CardCreationData): ACBase;
}
