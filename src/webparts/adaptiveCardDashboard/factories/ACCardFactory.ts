
import { ACBase } from '../models/ACBase';
import { 
  CardType, 
  CardCreationData, 
  IAdaptiveCardData, 
  IAdaptiveCardJson 
} from '../types/CardTypes';

/**
 * Default Card implementation for unknown types
 */
class DefaultCard extends ACBase {
  constructor(data?: IAdaptiveCardData) {
    const cardSchema = {
      type: "AdaptiveCard",
      version: "1.5",
      body: [
        {
          type: "TextBlock",
          text: "Default Card",
          weight: "Bolder",
          size: "Medium"
        }
      ]
    } as IAdaptiveCardJson;

    super(
      JSON.stringify(cardSchema),
      'default',
      data?.title || 'Default Card'
    );
  }

  public async fetchUserCards(): Promise<ACBase[]> {
    return [];
  }

  public render(): IAdaptiveCardJson {
    return JSON.parse(this.jsonSchema);
  }
}

/**
 * Factory class for creating different types of adaptive cards
 */
export class ACCardFactory {

  /**
   * Creates an adaptive card of the specified type
   * @param type - The type of card to create
   * @param data - Optional data for card creation
   * @returns ACBase - The created adaptive card instance
   */
  public createCard(type: CardType, data?: CardCreationData): ACBase {
    switch (type) {
      default:
        return this.createDefaultCard(data);
    }
  }

  /**
   * Returns available card types
   * @returns CardType[] - Array of available card type strings
   */
  public getAvailableCardTypes(): CardType[] {
    return [];
  }

  /**
   * Creates a default card for unknown types
   * @param data - Optional data for card creation
   * @returns ACBase - Default card instance
   */
  private createDefaultCard(data?: CardCreationData): ACBase {
    return new DefaultCard(data);
  }
}
