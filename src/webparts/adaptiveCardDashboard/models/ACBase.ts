import { IAdaptiveCardJson } from '../types/CardTypes';

/**
 * Base class for all Adaptive Cards
 * Represents the base model for adaptive cards with common properties and methods
 */
export abstract class ACBase {
  protected jsonSchema: string;
  protected cardType: string;
  protected title: string;

  constructor(jsonSchema: string, cardType: string, title: string) {
    this.jsonSchema = jsonSchema;
    this.cardType = cardType;
    this.title = title;
  }

  /**
   * Gets the JSON schema for the adaptive card
   */
  public getJsonSchema(): string {
    return this.jsonSchema;
  }

  /**
   * Gets the card type
   */
  public getCardType(): string {
    return this.cardType;
  }

  /**
   * Gets the card title
   */
  public getTitle(): string {
    return this.title;
  }

  /**
   * Sets the card title
   */
  public setTitle(title: string): void {
    this.title = title;
  }

  /**
   * Abstract method to fetch user-specific cards
   */
  public abstract fetchUserCards(): Promise<ACBase[]>;

  /**
   * Abstract method to render the card
   * @returns IAdaptiveCardJson - The rendered adaptive card data
   */
  public abstract render(): IAdaptiveCardJson;
}
