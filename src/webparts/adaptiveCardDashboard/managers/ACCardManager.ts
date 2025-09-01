import { ACBase } from '../models/ACBase';
import { ProfileDataService } from '../services/ProfileDataService';

import { ACCardFactory } from '../factories/ACCardFactory';
import { CardCreationData, CardType } from '../types/CardTypes';

/**
 * Manager class that coordinates retrieval and construction of all card types
 * Serves as the central coordinator for adaptive card operations
 */
export class ACCardManager {
  private cardCache: Map<string, ACBase>;
  private profileDataService: ProfileDataService;

  private cardFactory: ACCardFactory;

  constructor() {
    this.cardCache = new Map<string, ACBase>();
    this.profileDataService = new ProfileDataService();
    this.cardFactory = new ACCardFactory();
  }

  /**
   * Gets all available cards for the current user
   * @param userId - The ID of the user requesting cards
   * @param forceRefresh - Whether to bypass cache and fetch fresh data
   * @returns Promise<ACBase[]> - Array of adaptive cards
   */
  public async getCards(userId?: string, forceRefresh: boolean = false): Promise<ACBase[]> {
    try {
      console.log('ACCardManager: Getting cards for user', userId);
      
      const cacheKey = `cards_${userId || 'default'}`;
      
      // Check cache first unless force refresh is requested
      if (!forceRefresh && this.cardCache.has(cacheKey)) {
        console.log('ACCardManager: Returning cached cards');
        const cachedCard = this.cardCache.get(cacheKey);
        return cachedCard ? [cachedCard] : [];
      }

      // Fetch cards from multiple sources
      const allCards: ACBase[] = [];

      // Get profile-based cards if user ID is provided
      if (userId) {
        try {
          const profileCards = await this.profileDataService.getProfileConfig(userId);
          allCards.push(...profileCards);
        } catch (error) {
          console.error('Error fetching profile cards:', error);
        }
      }

     /*  // Get dynamic cards from agent
      try {
        const dynamicCards = await this.agent.fetchDynamicCards();
        allCards.push(...dynamicCards);
      } catch (error) {
        console.error('Error fetching dynamic cards:', error);
      } */

      // Add some default cards if no cards were retrieved
      if (allCards.length === 0) {
        allCards.push(...this.createDefaultCards());
      }

      // Cache the results
      if (allCards.length > 0) {
        allCards.forEach((card, index) => {
          this.cardCache.set(`${cacheKey}_${index}`, card);
        });
      }

      console.log(`ACCardManager: Retrieved ${allCards.length} cards`);
      return allCards;

    } catch (error) {
      console.error('ACCardManager: Error getting cards:', error);
      throw new Error('Failed to retrieve adaptive cards');
    }
  }

  /**
   * Fetches card definition by type and creates the card
   * @param cardType - The type of card to fetch definition for
   * @param data - Optional data to initialize the card
   * @returns Promise<ACBase> - The created adaptive card
   */
  public async fetchCardDefinition(cardType: CardType, data?: CardCreationData): Promise<ACBase> {
    try {
      console.log(`ACCardManager: Fetching card definition for type: ${cardType}`);

      // Check cache first
      const cacheKey = `definition_${cardType}`;
      if (this.cardCache.has(cacheKey)) {
        console.log('ACCardManager: Returning cached card definition');
        return this.cardCache.get(cacheKey)!;
      }

      // Create new card using factory
      const card = this.cardFactory.createCard(cardType, data);


      // Cache the card definition
      this.cardCache.set(cacheKey, card);

      console.log(`ACCardManager: Created card definition for type: ${cardType}`);
      return card;

    } catch (error) {
      console.error(`ACCardManager: Error fetching card definition for type ${cardType}:`, error);
      throw new Error(`Failed to fetch card definition for type: ${cardType}`);
    }
  }

  /**
   * Creates default cards when no specific cards are available
   * @returns ACBase[] - Array of default adaptive cards
   */
  private createDefaultCards(): ACBase[] {
    console.log('ACCardManager: Creating default cards');
    
    const defaultCards: ACBase[] = [];
    
    // Create default cards including document card
    const cardTypes: CardType[] = ['hrtips', 'task', 'calendar', 'document'];
    
    cardTypes.forEach(type => {
      try {
        const card = this.cardFactory.createCard(type);
        defaultCards.push(card);
      } catch (error) {
        console.error(`Error creating default card of type ${type}:`, error);
      }
    });

    return defaultCards;
  }

  /**
   * Clears the card cache
   * @param userId - Optional user ID to clear cache for specific user
   */
  public clearCache(userId?: string): void {
    if (userId) {
      const keysToDelete: string[] = [];
      this.cardCache.forEach((value: ACBase, key: string) => {
        if (key.indexOf(`cards_${userId}`) !== -1 || key.indexOf(`definition_`) !== -1) {
          keysToDelete.push(key);
        }
      });
      keysToDelete.forEach((key: string) => this.cardCache.delete(key));
      console.log(`ACCardManager: Cleared cache for user: ${userId}`);
    } else {
      this.cardCache.clear();
      console.log('ACCardManager: Cleared all cache');
    }
  }

  /**
   * Gets cache statistics
   * @returns object - Cache statistics
   */
  public getCacheStats(): { size: number; keys: string[] } {
    const keys: string[] = [];
    this.cardCache.forEach((value: ACBase, key: string) => {
      keys.push(key);
    });
    
    return {
      size: this.cardCache.size,
      keys: keys
    };
  }

  /**
   * Refreshes all cards for a user
   * @param userId - The user ID to refresh cards for
   * @returns Promise<ACBase[]> - Refreshed cards
   */
  public async refreshCards(userId?: string): Promise<ACBase[]> {
    console.log('ACCardManager: Refreshing cards');
    this.clearCache(userId);
    return this.getCards(userId, true);
  }

  /**
   * Gets available card types from the factory
   * @returns CardType[] - Array of available card types
   */
  public getAvailableCardTypes(): CardType[] {
    return this.cardFactory.getAvailableCardTypes();
  }
}
