import * as React from 'react';
import { ACCardGrid } from './ACCardGrid';
import { ACBase } from '../models/ACBase';

/**
 * Props interface for ACDashboard component
 */
export interface IACDashboardProps {
  id?: string;
  title?: string;
  userId?: string;
  columns?: number;
  className?: string;
}

/**
 * State interface for ACDashboard component
 */
export interface IACDashboardState {
  title: string;
  selectedCard: ACBase | undefined;
  isInitialized: boolean;
  isMobile: boolean;
}

/**
 * Main dashboard component that contains and manages the adaptive card grid
 * Serves as the primary container for the adaptive card dashboard functionality
 */
export class ACDashboard extends React.Component<IACDashboardProps, IACDashboardState> {
  private dashboardId: string;
  private resizeHandler: () => void;

  constructor(props: IACDashboardProps) {
    super(props);
    
    this.dashboardId = props.id || `dashboard-${Date.now()}`;
    
    // Initialize responsive state
    const isMobile = typeof window !== 'undefined' ? window.innerWidth <= 768 : false;
    
    this.state = {
      title: props.title || 'Adaptive Card Dashboard',
      selectedCard: undefined,
      isInitialized: false,
      isMobile: isMobile
    };

    // Bind resize handler
    this.resizeHandler = this.handleResize.bind(this);
  }

  /**
   * Handles window resize events for responsive behavior
   */
  private handleResize = (): void => {
    if (typeof window !== 'undefined') {
      const isMobile = window.innerWidth <= 768;
      this.setState({ isMobile });
    }
  };

  /**
   * Component lifecycle method - called after component mounts
   */
  public componentDidMount(): void {
    this.render();
    this.loadCardGrid();
    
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
   * Main render method for the dashboard
   * Initializes and displays the dashboard with responsive card grid
   */
  public render(): React.ReactElement<IACDashboardProps> {
    const { userId, columns, className } = this.props;
    const { selectedCard, isMobile } = this.state;
    
    // Responsive dashboard styling
    const dashboardStyle: React.CSSProperties = {
      width: '100%',
      minHeight: isMobile ? '300px' : '500px',
      backgroundColor: '#f8f9fa',
      borderRadius: isMobile ? '4px' : '8px',
      boxShadow: isMobile ? '0 1px 4px rgba(0,0,0,0.1)' : '0 2px 8px rgba(0,0,0,0.1)',
      overflow: 'hidden'
    };
    return (
      <div 
        id={this.dashboardId}
        className={`ac-dashboard ${className || ''}`}
        style={dashboardStyle}
      >
        <div className="ac-dashboard-content">
          <ACCardGrid
            userId={userId}
            columns={columns}
            onCardClick={this.handleCardClick}
            className="ac-dashboard-grid"
          />
        </div>
        {selectedCard && this.renderCardModal(selectedCard)}
      </div>
    );
  }

  /**
   * Loads the card grid component
   * This method initializes the card grid within the dashboard
   */
  public loadCardGrid = (): void => {
    try {
      console.log('ACDashboard: Loading card grid...');
      
      this.setState({ 
        isInitialized: true 
      });
      
      console.log('ACDashboard: Card grid loaded successfully');
      
    } catch (error) {
      console.error('ACDashboard: Error loading card grid:', error);
    }
  };

  /**
   * Handles card click events
   * @param card - The clicked adaptive card
   */
  private handleCardClick = (card: ACBase): void => {
    console.log('ACDashboard: Card clicked:', card.getTitle());
    
    this.setState({
      selectedCard: card
    });
  };

  /**
   * Closes the card modal
   */
  private closeCardModal = (): void => {
    this.setState({
      selectedCard: undefined
    });
  };

  /**
   * Renders a responsive modal for displaying card details
   * @param card - The card to display in modal
   */
  private renderCardModal(card: ACBase): JSX.Element {
    const { isMobile } = this.state;
    
    // Responsive modal styling
    const modalStyle: React.CSSProperties = {
      backgroundColor: 'white',
      borderRadius: isMobile ? '4px' : '8px',
      padding: isMobile ? '16px' : '24px',
      maxWidth: isMobile ? '95%' : '600px',
      width: isMobile ? '95%' : '90%',
      maxHeight: isMobile ? '90%' : '80%',
      overflow: 'auto',
      boxShadow: '0 4px 16px rgba(0,0,0,0.2)',
      margin: isMobile ? '8px' : '0'
    };

    const headerStyle: React.CSSProperties = {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: isMobile ? '12px' : '16px',
      paddingBottom: isMobile ? '12px' : '16px',
      borderBottom: '1px solid #e1e1e1'
    };

    return (
      <div 
        className="ac-card-modal-overlay"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: isMobile ? '8px' : '16px'
        }}
        onClick={this.closeCardModal}
      >
        <div 
          className="ac-card-modal"
          style={modalStyle}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="ac-card-modal-header" style={headerStyle}>
            <h2 style={{ 
              margin: 0, 
              fontSize: isMobile ? '18px' : '20px',
              lineHeight: '1.2'
            }}>
              {card.getTitle()}
            </h2>
            <button
              onClick={this.closeCardModal}
              style={{
                background: 'none',
                border: 'none',
                fontSize: isMobile ? '20px' : '24px',
                cursor: 'pointer',
                color: '#666',
                padding: '4px',
                minWidth: '32px',
                minHeight: '32px'
              }}
            >
              ×
            </button>
          </div>
          
          <div className="ac-card-modal-content">
            <div style={{ 
              marginBottom: isMobile ? '12px' : '16px',
              fontSize: isMobile ? '14px' : '16px'
            }}>
              <strong>Card Type:</strong> {card.getCardType()}
            </div>
            
            <div style={{ 
              marginBottom: isMobile ? '12px' : '16px',
              fontSize: isMobile ? '14px' : '16px'
            }}>
              <strong>Card Schema:</strong>
              <pre style={{
                backgroundColor: '#f5f5f5',
                // padding: isMobile ? '8px' : '12px',
                borderRadius: '4px',
                overflow: 'auto',
                fontSize: isMobile ? '10px' : '12px',
                maxHeight: isMobile ? '200px' : '300px',
                lineHeight: '1.3'
              }}>
                {JSON.stringify(JSON.parse(card.getJsonSchema()), null, 2)}
              </pre>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /**
   * Updates the dashboard title
   * @param newTitle - The new title for the dashboard
   */
  public updateTitle(newTitle: string): void {
    this.setState({
      title: newTitle
    });
    console.log(`ACDashboard: Title updated to: ${newTitle}`);
  }

  /**
   * Gets the dashboard ID
   * @returns string - The unique dashboard ID
   */
  public getId(): string {
    return this.dashboardId;
  }

  /**
   * Gets the current dashboard title
   * @returns string - The current title
   */
  public getTitle(): string {
    return this.state.title;
  }

  /**
   * Refreshes the entire dashboard
   */
  public refresh = (): void => {
    console.log('ACDashboard: Refreshing dashboard...');
    this.loadCardGrid();
  };
}
