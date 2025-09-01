import * as React from 'react';
import * as AdaptiveCards from 'adaptivecards';
import { DonutChart, PieChart, VerticalBarChart, IChartDataPoint, IDataPoint, IVerticalBarChartDataPoint } from '@fluentui/react-charting';
import { ACBase } from '../models/ACBase';
import { ACCardManager } from '../managers/ACCardManager';
import { IAdaptiveCardJson, IAdaptiveCardElement, ITextBlockElement } from '../types/CardTypes';
import styles from './AdaptiveCardDashboard.module.scss';

// Renderer interface definitions
interface IChartData {
  label: string;
  value: number;
  color?: string;
}

interface ITableData {
  headers: string[];
  rows: string[][];
}

// Chart element interfaces
interface IChartElement extends IAdaptiveCardElement {
  type: 'chart.donut' | 'chart.pie' | 'chart.VerticalBar';
  data: IChartData[];
  title?: string;
}

interface ITableElement extends IAdaptiveCardElement {
  type: 'table';
  data: ITableData;
}

/**
 * Props interface for ACCardGrid component
 */
export interface IACCardGridProps {
  userId?: string;
  columns?: number;
  onCardClick?: (card: ACBase) => void;
  className?: string;
}

/**
 * State interface for ACCardGrid component
 */
export interface IACCardGridState {
  cards: ACBase[];
  isLoading: boolean;
  error: string | undefined;
  screenWidth: number;
  isMobile: boolean;
  isTablet: boolean;
}

/**
 * Grid component for displaying adaptive cards
 * Manages the layout and display of multiple adaptive cards
 */
export class ACCardGrid extends React.Component<IACCardGridProps, IACCardGridState> {
  private cardManager: ACCardManager;
  private resizeHandler: () => void;

  constructor(props: IACCardGridProps) {
    super(props);
    
    this.cardManager = new ACCardManager();
    
    // Initialize responsive state
    const screenWidth = typeof window !== 'undefined' ? window.innerWidth : 1200;
    
    this.state = {
      cards: [],
      isLoading: false,
      error: undefined,
      screenWidth: screenWidth,
      isMobile: screenWidth <= 768,
      isTablet: screenWidth > 768 && screenWidth <= 1024
    };

    // Bind resize handler
    this.resizeHandler = this.handleResize.bind(this);
  }

  /**
   * Component lifecycle method - called after component mounts
   */
  public componentDidMount(): void {
    void this.loadCardGrid();
    
    // Add resize listener for responsive behavior
    if (typeof window !== 'undefined') {
      window.addEventListener('resize', this.resizeHandler);
    }
  }

  /**
   * Component lifecycle method - called before component unmounts
   */
  public componentWillUnmount(): void {
    // Remove resize listener
    if (typeof window !== 'undefined') {
      window.removeEventListener('resize', this.resizeHandler);
    }
  }

  /**
   * Handles window resize events for responsive behavior
   */
  private handleResize = (): void => {
    if (typeof window !== 'undefined') {
      const screenWidth = window.innerWidth;
      const isMobile = screenWidth <= 768;
      const isTablet = screenWidth > 768 && screenWidth <= 1024;

      this.setState({
        screenWidth,
        isMobile,
        isTablet
      });
    }
  };

  /**
   * Component lifecycle method - called when props change
   */
  public componentDidUpdate(prevProps: IACCardGridProps): void {
    if (prevProps.userId !== this.props.userId) {
      void this.loadCardGrid();
    }
  }

  /**
   * Loads the card grid with adaptive cards
   */
  public loadCardGrid = async (): Promise<void> => {
    try {
      console.log('ACCardGrid: Loading card grid...');
      
      this.setState({ isLoading: true, error: undefined });
      
      await this.requestCards();
      
    } catch (error) {
      console.error('ACCardGrid: Error loading card grid:', error);
      this.setState({ 
        error: error instanceof Error ? error.message : 'Failed to load cards',
        isLoading: false 
      });
    }
  };

  /**
   * Requests cards from the card manager
   */
  public requestCards = async (): Promise<void> => {
    try {
      console.log('ACCardGrid: Requesting cards from card manager...');
      
      const cards = await this.cardManager.getCards(this.props.userId);
      
      this.setState({ 
        cards: cards,
        isLoading: false,
        error: undefined 
      });
      
      console.log(`ACCardGrid: Loaded ${cards.length} cards`);
      
    } catch (error) {
      console.error('ACCardGrid: Error requesting cards:', error);
      throw error;
    }
  };

  /**
   * Displays the cards in a responsive grid layout
   */
  public displayCards(): JSX.Element[] {
    const { onCardClick } = this.props;
    const { isMobile } = this.state;
    
    return this.state.cards.map((card, index) => {
      try {
        const cardData = card.render();
        // Responsive card styling
        const cardStyle: React.CSSProperties = {
          border: '1px solid #e1e1e1',
          borderRadius: '8px',
          padding: isMobile ? '12px' : '16px',
          margin: isMobile ? '4px 0' : '8px',
          backgroundColor: '#ffffff',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          cursor: onCardClick ? 'pointer' : 'default',
          minHeight: isMobile ? '150px' : '200px',
          width: '100%',
          boxSizing: 'border-box',
          transition: 'all 0.3s ease',
          fontFamily: 'BlenderPro, -apple-system, BlinkMacSystemFont, "Segoe UI", "Roboto", sans-serif',
          // Mobile-specific styles
          ...(isMobile && {
            marginBottom: '12px',
            marginLeft: '0',
            marginRight: '0'
          })
        };

        return (
          <div 
            key={`card-${index}`}
            className="ac-card-item"
            onClick={() => onCardClick && onCardClick(card)}
            style={cardStyle}
            onMouseEnter={(e) => {
              if (!isMobile) {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 4px 8px rgba(0,0,0,0.15)';
              }
            }}
            onMouseLeave={(e) => {
              if (!isMobile) {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1)';
              }
            }}
          >
            <div className="ac-card-header" />
            <div className="ac-card-content">
              {this.renderCardContent(cardData)}
            </div>
          </div>
        );
      } catch (error) {
        console.error(`Error rendering card ${index}:`, error);
        return (
          <div 
            key={`error-card-${index}`}
            className="ac-card-item ac-card-error"
            style={{
              border: '1px solid #ff6b6b',
              borderRadius: '8px',
              padding: isMobile ? '12px' : '16px',
              margin: isMobile ? '4px 0' : '8px',
              backgroundColor: '#ffe0e0',
              minHeight: isMobile ? '120px' : '200px',
              width: '100%',
              boxSizing: 'border-box',
              fontFamily: 'BlenderPro, -apple-system, BlinkMacSystemFont, "Segoe UI", "Roboto", sans-serif'
            }}
          >
            <h3 style={{ color: '#d63031', margin: '0 0 8px 0', fontSize: isMobile ? '14px' : '16px' }}>Error</h3>
            <p style={{ color: '#636e72', margin: 0, fontSize: isMobile ? '12px' : '14px' }}>
              Failed to render card
            </p>
          </div>
        );
      }
    });
  }

  /**
   * Renders the content of an individual card
   * @param cardData - The adaptive card JSON data to render
   * @returns JSX.Element - The rendered card content
   */
  private renderCardContent(cardData: IAdaptiveCardJson): JSX.Element {
    if (!cardData || !cardData.body) {
      return <p>No content available</p>;
    }

    try {
      // Check if any element requires custom chart rendering
      const hasCustomElements = cardData.body.some(element => 
        this.requiresCustomRenderer(element.type)
      );

      if (hasCustomElements) {
        return this.renderWithCustomRenderer(cardData);
      } else {
        return this.renderWithNativeRenderer(cardData);
      }
    } catch (error) {
      console.error('Error rendering card content:', error);
      return <p>Error rendering content</p>;
    }
  }

  /**
   * Determines if an element type requires custom chart rendering
   * @param elementType - The type of the adaptive card element
   * @returns boolean - True if custom renderer should be used
   */
  private requiresCustomRenderer(elementType: string): boolean {
    const customTypes = [
      'chart.donut',
      'chart.pie', 
      'chart.VerticalBar',
      'table'
    ];
    return customTypes.indexOf(elementType) !== -1;
  }

  /**
   * Native Adaptive Card Renderer - uses adaptivecards npm package
   * @param cardData - The adaptive card JSON data
   * @returns JSX.Element - Rendered content using native adaptive cards
   */
  private renderWithNativeRenderer(cardData: IAdaptiveCardJson): JSX.Element {
    try {
      // Create a new adaptive card instance for this render
      const adaptiveCard = new AdaptiveCards.AdaptiveCard();
      
      // Parse the card payload
      adaptiveCard.parse(cardData);
      
      // Render the card to HTML - Native AdaptiveCards rendering with BlenderPro font
      const renderedCard = adaptiveCard.render();
      
      if (renderedCard) {
        // Return the rendered card wrapped in a div with proper styling
        return (
          <div 
            className={`adaptive-card-container native-renderer ${styles['adaptive-card-container']}`}
            ref={(el) => {
              if (el && renderedCard) {
                // Clear previous content
                el.innerHTML = '';
                // Append the rendered adaptive card
                el.appendChild(renderedCard);
              }
            }}
          />
        );
      } else {
        // Fallback if rendering fails
        return this.renderFallbackContent(cardData);
      }
    } catch (error) {
      console.error('Error rendering adaptive card with native renderer:', error);
      return this.renderFallbackContent(cardData);
    }
  }

  /**
   * Fallback content renderer when native rendering fails
   * @param cardData - The adaptive card JSON data
   * @returns JSX.Element - Fallback rendered content
   */
  private renderFallbackContent(cardData: IAdaptiveCardJson): JSX.Element {
    return (
      <div className="adaptive-card-body native-renderer-fallback">
        {cardData.body && cardData.body.map((element: IAdaptiveCardElement, index: number) => {
          if (element.type === 'TextBlock') {
            const textElement = element as ITextBlockElement;
            return (
              <p 
                key={index}
                style={{
                  fontSize: textElement.size === 'medium' ? '14px' : '12px',
                  fontWeight: textElement.weight === 'bolder' ? 'bold' : 'normal',
                  margin: '4px 0',
                  fontFamily: 'BlenderPro, -apple-system, BlinkMacSystemFont, "Segoe UI", "Roboto", sans-serif'
                }}
              >
                {textElement.text}
              </p>
            );
          }
          return <div key={index} style={{ fontFamily: 'BlenderPro, -apple-system, BlinkMacSystemFont, "Segoe UI", "Roboto", sans-serif' }}>Unsupported element type: {element.type}</div>;
        })}
      </div>
    );
  }

  /**
   * Custom Chart Renderer - uses FluentUI charting components
   * @param cardData - The adaptive card JSON data
   * @returns JSX.Element - Rendered content using custom charts
   */
  private renderWithCustomRenderer(cardData: IAdaptiveCardJson): JSX.Element {
    return (
      <div className="adaptive-card-body custom-renderer">
        {cardData.body.map((element: IAdaptiveCardElement, index: number) => {
          return this.renderCustomElement(element, index);
        })}
      </div>
    );
  }

  /**
   * Renders individual custom elements
   * @param element - The adaptive card element
   * @param index - Element index for key
   * @returns JSX.Element - Rendered element
   */
  private renderCustomElement(element: IAdaptiveCardElement, index: number): JSX.Element {
    switch (element.type) {
      case 'chart.donut':
        return this.renderDonutChart(element as IChartElement, index);
      case 'chart.pie':
        return this.renderPieChart(element as IChartElement, index);
      case 'chart.VerticalBar':
        return this.renderVerticalBarChart(element as IChartElement, index);
      case 'table':
        return this.renderTable(element as ITableElement, index);
      case 'TextBlock': {
        // Handle text blocks in custom renderer too
        const textElement = element as ITextBlockElement;
        return (
          <p 
            key={index}
            style={{
              fontSize: textElement.size === 'medium' ? '14px' : '12px',
              fontWeight: textElement.weight === 'bolder' ? 'bold' : 'normal',
              margin: '4px 0',
              fontFamily: 'BlenderPro, -apple-system, BlinkMacSystemFont, "Segoe UI", "Roboto", sans-serif'
            }}
          >
            {textElement.text}
          </p>
        );
      }
      default:
        return <div key={index}>Custom renderer - Unsupported element type: {element.type}</div>;
    }
  }

  /**
   * Helper function to convert minutes to hours:minutes format
   * @param minutes - Number of minutes to convert
   * @returns Formatted string (e.g., "2h 30m", "45m", "3h")
   */
  private convertMinutesToHoursFormat = (minutes: number): string => {
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    
    if (hours === 0) {
      return `${remainingMinutes}m`;
    } else if (remainingMinutes === 0) {
      return `${hours}h`;
    } else {
      return `${hours}h ${remainingMinutes}m`;
    }
  };

  /**
   * Renders a donut chart using Fluent UI React Charting
   * @param element - Chart element data
   * @param index - Element index
   * @returns JSX.Element - Rendered donut chart
   */
  private renderDonutChart(element: IChartElement, index: number): JSX.Element {
    const { data, title } = element;

    // Transform JSON data to Fluent UI chart format
    const chartData: IChartDataPoint[] = data.map((item, i) => {
      // Achmea color palette from .achmea-colors SCSS
      const achmeaColors = ['#2c729c', '#3a693b', '#787a00', '#ba4576', '#996917', '#e6ac00', '#e57002', '#00c2df', '#3f4075'];
      return {
        legend: item.label,
        data: item.value,
        color: item.color || achmeaColors[i % achmeaColors.length]
      };
    });

    // Calculate total for center content
    const totalValue = data.reduce((sum, item) => sum + item.value, 0);
    const shouldConvertToTime = data.some(item => item.value > 1000); // Assume large numbers are minutes

    return (
      <div key={index} className="chart-container" style={{ margin: '16px 0', fontFamily: 'BlenderPro, -apple-system, BlinkMacSystemFont, "Segoe UI", "Roboto", sans-serif' }}>
        {title && <h4 style={{ margin: '0 0 8px 0', fontFamily: 'inherit' }}>{title}</h4>}
        <div style={{ width: '300px', height: '300px' }}>
          <DonutChart
            data={{
              chartData: chartData
            }}
            innerRadius={50}
            hideLegend={false}
            height={250}
            width={300}
            valueInsideDonut={shouldConvertToTime ? this.convertMinutesToHoursFormat(totalValue) : totalValue.toString()}
            onRenderCalloutPerDataPoint={(props: IChartDataPoint) => {
              const value = props.data || 0;
              const formattedValue = shouldConvertToTime ? this.convertMinutesToHoursFormat(value) : value.toString();
              return (
                <div style={{ fontFamily: 'BlenderPro, sans-serif', padding: '8px' }}>
                  <div style={{ fontWeight: 'bold' }}>{props.legend}</div>
                  <div>{formattedValue}</div>
                </div>
              );
            }}
            styles={{
              root: { fontFamily: 'BlenderPro, -apple-system, BlinkMacSystemFont, "Segoe UI", "Roboto", sans-serif' }
            }}
          />
        </div>
      </div>
    );
  }

  /**
   * Renders a pie chart using Fluent UI React Charting
   * @param element - Chart element data
   * @param index - Element index
   * @returns JSX.Element - Rendered pie chart
   */
  private renderPieChart(element: IChartElement, index: number): JSX.Element {
    const { data, title } = element;

    // Transform JSON data to Fluent UI chart format for pie chart
    const pieChartData: IDataPoint[] = data.map((item, i) => {
      // Achmea color palette from .achmea-colors SCSS
      const achmeaColors = ['#2c729c', '#3a693b', '#787a00', '#ba4576', '#996917', '#e6ac00', '#e57002', '#00c2df', '#3f4075'];
      return {
        x: item.label,
        y: item.value,
        color: item.color || achmeaColors[i % achmeaColors.length]
      };
    });
    
    return (
      <div key={index} className="chart-container" style={{ margin: '16px 0', fontFamily: 'BlenderPro, -apple-system, BlinkMacSystemFont, "Segoe UI", "Roboto", sans-serif' }}>
        {title && <h4 style={{ margin: '0 0 8px 0', fontFamily: 'inherit' }}>{title}</h4>}
        <div style={{ width: '300px', height: '300px' }}>
          <PieChart
            data={pieChartData}
            height={250}
            width={300}
          />
        </div>
      </div>
    );
  }

  /**
   * Renders a vertical bar chart using Fluent UI React Charting
   * @param element - Chart element data
   * @param index - Element index
   * @returns JSX.Element - Rendered vertical bar chart
   */
  private renderVerticalBarChart(element: IChartElement, index: number): JSX.Element {
    const { data, title } = element;

    // Transform JSON data to Fluent UI vertical bar chart format
    const barChartData: IVerticalBarChartDataPoint[] = data.map((item, i) => {
      // Achmea color palette from .achmea-colors SCSS
      const achmeaColors = ['#2c729c', '#3a693b', '#787a00', '#ba4576', '#996917', '#e6ac00', '#e57002', '#00c2df', '#3f4075'];
      return {
        x: item.label,
        y: item.value,
        color: item.color || achmeaColors[i % achmeaColors.length]
      };
    });

    const shouldConvertToTime = data.some(item => item.value > 1000); // Assume large numbers are minutes
    
    return (
      <div key={index} className="chart-container" style={{ margin: '16px 0', fontFamily: 'BlenderPro, -apple-system, BlinkMacSystemFont, "Segoe UI", "Roboto", sans-serif' }}>
        {title && <h4 style={{ margin: '0 0 8px 0', fontFamily: 'inherit' }}>{title}</h4>}
        <div style={{ width: '400px', height: '300px' }}>
          <VerticalBarChart
            data={barChartData}
            height={250}
            width={400}
            yAxisTickCount={6}
            onRenderCalloutPerDataPoint={(props: IVerticalBarChartDataPoint) => {
              const value = props.y || 0;
              const formattedValue = shouldConvertToTime ? this.convertMinutesToHoursFormat(value) : value.toString();
              return (
                <div style={{ fontFamily: 'BlenderPro, sans-serif', padding: '8px' }}>
                  <div style={{ fontWeight: 'bold' }}>{props.x}</div>
                  <div>{formattedValue}</div>
                </div>
              );
            }}
          />
        </div>
      </div>
    );
  }

  /**
   * Renders a table using custom styling
   * @param element - Table element data
   * @param index - Element index
   * @returns JSX.Element - Rendered table
   */
  private renderTable(element: ITableElement, index: number): JSX.Element {
    const { data } = element;
    
    return (
      <div key={index} className="table-container" style={{ margin: '16px 0', fontFamily: 'BlenderPro, -apple-system, BlinkMacSystemFont, "Segoe UI", "Roboto", sans-serif' }}>
        <table style={{ 
          width: '100%', 
          borderCollapse: 'collapse',
          border: '1px solid #d1d1d1',
          fontFamily: 'inherit'
        }}>
          <thead>
            <tr style={{ backgroundColor: '#f8f9fa' }}>
              {data.headers.map((header, i) => (
                <th key={i} style={{ 
                  padding: '8px 12px',
                  textAlign: 'left',
                  borderBottom: '2px solid #d1d1d1',
                  fontSize: '14px',
                  fontWeight: 'bold',
                  fontFamily: 'inherit'
                }}>
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.rows.map((row, rowIndex) => (
              <tr key={rowIndex} style={{ 
                backgroundColor: rowIndex % 2 === 0 ? '#ffffff' : '#f8f9fa'
              }}>
                {row.map((cell, cellIndex) => (
                  <td key={cellIndex} style={{ 
                    padding: '8px 12px',
                    borderBottom: '1px solid #e1e1e1',
                    fontSize: '13px',
                    fontFamily: 'inherit'
                  }}>
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  /**
   * Refreshes the card grid
   */
  public refresh = async (): Promise<void> => {
    await this.loadCardGrid();
  };

  /**
   * Gets the current number of columns for the grid based on screen size
   */
  private getColumns(): number {
    const { isMobile, isTablet } = this.state;
    const propsColumns = this.props.columns || 4;

    // Mobile: Always 1 column (stacked)
    if (isMobile) {
      return 1;
    }
    
    // Tablet: Maximum 2 columns
    if (isTablet) {
      return Math.min(propsColumns, 2);
    }
    
    // Desktop: Use props or default to 4
    return propsColumns;
  }

  /**
   * Renders the component with responsive grid layout
   */
  public render(): React.ReactElement<IACCardGridProps> {
    const { className } = this.props;
    const { isLoading, error, cards, isMobile } = this.state;
    
    // Responsive grid styling
    const gridStyle: React.CSSProperties = {
      display: 'grid',
      gridTemplateColumns: isMobile 
        ? '1fr' // Single column on mobile
        : `repeat(${this.getColumns()}, 1fr)`,
      gap: isMobile ? '8px' : '16px',
      padding: isMobile ? '8px' : '16px',
      minHeight: '400px',
      width: '100%',
      boxSizing: 'border-box'
    };

    // Container styling for responsive behavior
    const containerStyle: React.CSSProperties = {
      width: '100%',
      maxWidth: '100%',
      overflow: 'hidden',
      fontFamily: 'BlenderPro, -apple-system, BlinkMacSystemFont, "Segoe UI", "Roboto", sans-serif',
      ...(isMobile && {
        padding: '0 4px'
      })
    };

    return (
      <div className={`ac-card-grid ${className || ''}`} style={containerStyle}>
        {isLoading && (
          <div className="ac-card-grid-loading" style={{ 
            textAlign: 'center', 
            padding: isMobile ? '20px' : '40px',
            fontFamily: 'inherit'
          }}>
            <p style={{ fontSize: isMobile ? '14px' : '16px', fontFamily: 'inherit' }}>Loading cards...</p>
          </div>
        )}
        {error && (
          <div className="ac-card-grid-error" style={{ 
            textAlign: 'center', 
            padding: isMobile ? '20px' : '40px',
            color: '#d63031',
            backgroundColor: '#ffe0e0',
            margin: isMobile ? '8px' : '16px',
            borderRadius: '8px',
            fontSize: isMobile ? '14px' : '16px',
            fontFamily: 'inherit'
          }}>
            <h3 style={{ fontSize: isMobile ? '16px' : '18px', margin: '0 0 8px 0', fontFamily: 'inherit' }}>Error Loading Cards</h3>
            <p style={{ margin: '0 0 16px 0', fontFamily: 'inherit' }}>{error}</p>
            <button 
              onClick={this.refresh}
              style={{
                padding: isMobile ? '6px 12px' : '8px 16px',
                backgroundColor: '#0078d4',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: isMobile ? '14px' : '16px',
                fontFamily: 'inherit'
              }}
            >
              Retry
            </button>
          </div>
        )}
        
        {!isLoading && !error && cards.length === 0 && (
          <div className="ac-card-grid-empty" style={{ 
            textAlign: 'center', 
            padding: isMobile ? '20px' : '40px',
            fontFamily: 'inherit'
          }}>
            <h3 style={{ fontSize: isMobile ? '16px' : '18px', margin: '0 0 8px 0', fontFamily: 'inherit' }}>No Cards Available</h3>
            <p style={{ margin: '0 0 16px 0', fontSize: isMobile ? '14px' : '16px', fontFamily: 'inherit' }}>No adaptive cards found for display.</p>
            <button 
              onClick={this.refresh}
              style={{
                padding: isMobile ? '6px 12px' : '8px 16px',
                backgroundColor: '#0078d4',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: isMobile ? '14px' : '16px',
                fontFamily: 'inherit'
              }}
            >
              Refresh
            </button>
          </div>
        )}
        
        {!isLoading && !error && cards.length > 0 && (
          <div className="ac-card-grid-content" style={gridStyle}>
            {this.displayCards()}
          </div>
        )}
      </div>
    );
  }
}
