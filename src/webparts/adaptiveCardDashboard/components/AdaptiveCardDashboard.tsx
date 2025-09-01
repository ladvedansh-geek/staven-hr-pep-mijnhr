import * as React from 'react';
import styles from './AdaptiveCardDashboard.module.scss';
import type { IAdaptiveCardDashboardProps } from './IAdaptiveCardDashboardProps';
import { ACDashboard } from './ACDashboard';

export default class AdaptiveCardDashboard extends React.Component<IAdaptiveCardDashboardProps> {
  public render(): React.ReactElement<IAdaptiveCardDashboardProps> {
    const {
      hasTeamsContext,
      userDisplayName
    } = this.props;
    return (
      <section className={`${styles.adaptiveCardDashboard} ${hasTeamsContext ? styles.teams : ''}`}>
        {/* Integrated Adaptive Card Dashboard */}
        <div className={styles.dashboardContainer}>
          <ACDashboard
            id="main-adaptive-card-dashboard"
            title="Adaptive Card Dashboard"
            userId={userDisplayName}
            columns={4}
            className={styles.spfxAdaptiveDashboard}
          />
        </div>
      </section>
    );
  }
}
