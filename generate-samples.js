#!/usr/bin/env node

/**
 * VDOC Sample Generator
 *
 * Generates sample institutional PDFs for all VDOC template types.
 * Used for testing templates and demonstrating the VDOC Protocol.
 *
 * VLTRN Data Rooms - VDOC Protocol Implementation
 */

const path = require('path');
const fs = require('fs-extra');
const { VDOCGenerator } = require('./generator');

// ============================================================================
// SAMPLE DOCUMENT DATA
// ============================================================================

const SAMPLE_DOCUMENTS = [
  // -------------------------------------------------------------------------
  // EXECUTIVE SUMMARY
  // -------------------------------------------------------------------------
  {
    template: 'executive',
    data: {
      DOCUMENT_TITLE: 'VLTRN Ecosystem Strategic Overview',
      DOCUMENT_SUBTITLE: 'Q1 2026 Executive Brief',
      DOCUMENT_ID: 'VDOC-VLT-EXEC-2026-0001',
      CLASSIFICATION: 'CONFIDENTIAL',
      VERSION: '1.0',
      ENTITY_NAME: 'VLTRN Holdings, LLC',
      AUTHOR: 'Office of the Chairman',
      PREPARED_BY: 'Strategic Operations Team',
      APPROVED_BY: 'Oracle Validator Council',

      EXECUTIVE_SUMMARY_CONTENT: `
        <div class="key-points">
          <h3>Key Highlights</h3>
          <ul>
            <li>Ecosystem revenue increased 47% YoY to $12.4M</li>
            <li>E9th Protocol TVL reached $8.2M across 3 chains</li>
            <li>DataV platform onboarded 28 enterprise clients</li>
            <li>Carbon6 creator network expanded to 156 members</li>
            <li>TicketV processed 45,000 transactions</li>
          </ul>
        </div>
      `,

      MAIN_CONTENT: `
        <section id="strategic-overview">
          <h2>1. Strategic Overview</h2>
          <p>VLTRN Holdings continues to execute on its multi-vertical technology strategy,
          with significant progress across all portfolio companies. The ecosystem approach
          enables synergies between entities while maintaining operational independence.</p>

          <h3>1.1 Portfolio Performance</h3>
          <table class="data-table">
            <thead>
              <tr>
                <th>Entity</th>
                <th>Revenue</th>
                <th>Growth</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>E9th Protocol</td>
                <td>$2.1M</td>
                <td>+89%</td>
                <td><span class="status-badge status-active">Active</span></td>
              </tr>
              <tr>
                <td>DataV Agency</td>
                <td>$4.8M</td>
                <td>+52%</td>
                <td><span class="status-badge status-active">Active</span></td>
              </tr>
              <tr>
                <td>Carbon6 Creative</td>
                <td>$3.2M</td>
                <td>+34%</td>
                <td><span class="status-badge status-active">Active</span></td>
              </tr>
              <tr>
                <td>TicketV</td>
                <td>$1.8M</td>
                <td>+127%</td>
                <td><span class="status-badge status-growth">Growth</span></td>
              </tr>
              <tr>
                <td>VisualX</td>
                <td>$0.5M</td>
                <td>N/A</td>
                <td><span class="status-badge status-new">Launch</span></td>
              </tr>
            </tbody>
          </table>
        </section>

        <section id="key-initiatives">
          <h2>2. Key Initiatives</h2>

          <h3>2.1 Technology Infrastructure</h3>
          <p>Centralized authentication system (SanctuaryOS) deployed across all entities,
          enabling single sign-on and unified identity management.</p>

          <h3>2.2 Capital Markets</h3>
          <p>SBLC monetization pipeline established with $50M facility in negotiation.
          E9th token listing on tier-2 exchanges completed.</p>

          <h3>2.3 Governance</h3>
          <p>Oracle Validator Council formalized with 5-member structure.
          Multi-signature consensus protocol operational for all major decisions.</p>
        </section>

        <section id="outlook">
          <h2>3. Q2 2026 Outlook</h2>
          <ul>
            <li>Launch ChainFree banking infrastructure</li>
            <li>Complete ExFreight logistics platform MVP</li>
            <li>Expand DataV to European markets</li>
            <li>E9th cross-chain deployment to Solana</li>
          </ul>
        </section>
      `,

      VERSION_HISTORY_ROWS: `
        <tr>
          <td>1.0</td>
          <td>January 9, 2026</td>
          <td>Strategic Operations</td>
          <td>Initial release</td>
          <td>Chairman</td>
        </tr>
      `
    }
  },

  // -------------------------------------------------------------------------
  // FINANCIAL REPORT
  // -------------------------------------------------------------------------
  {
    template: 'financial',
    data: {
      DOCUMENT_TITLE: 'VLTRN Holdings Consolidated Financial Statements',
      DOCUMENT_SUBTITLE: 'Fiscal Year 2025 Annual Report',
      DOCUMENT_ID: 'VDOC-VLT-FIN-2026-0001',
      CLASSIFICATION: 'CONFIDENTIAL',
      VERSION: '1.0',
      ENTITY_NAME: 'VLTRN Holdings, LLC',
      AUTHOR: 'TREASURY-V Financial Controller',
      PREPARED_BY: 'Finance & Accounting Team',
      APPROVED_BY: 'CFO & Oracle Financial Validator',

      EXECUTIVE_SUMMARY_CONTENT: `
        <div class="financial-highlights">
          <div class="highlight-card">
            <span class="label">Total Revenue</span>
            <span class="value">$12,400,000</span>
            <span class="delta positive">+47% YoY</span>
          </div>
          <div class="highlight-card">
            <span class="label">Net Income</span>
            <span class="value">$2,180,000</span>
            <span class="delta positive">+62% YoY</span>
          </div>
          <div class="highlight-card">
            <span class="label">Total Assets</span>
            <span class="value">$28,500,000</span>
            <span class="delta positive">+38% YoY</span>
          </div>
          <div class="highlight-card">
            <span class="label">Cash Position</span>
            <span class="value">$4,200,000</span>
            <span class="delta positive">+25% YoY</span>
          </div>
        </div>
      `,

      MAIN_CONTENT: `
        <section id="income-statement">
          <h2>1. Consolidated Income Statement</h2>
          <p class="statement-period">For the Year Ended December 31, 2025</p>

          <table class="financial-table">
            <thead>
              <tr>
                <th>Line Item</th>
                <th class="amount">2025</th>
                <th class="amount">2024</th>
                <th class="amount">Change</th>
              </tr>
            </thead>
            <tbody>
              <tr class="section-header">
                <td colspan="4">Revenue</td>
              </tr>
              <tr>
                <td class="indent-1">Service Revenue</td>
                <td class="amount">$8,420,000</td>
                <td class="amount">$5,840,000</td>
                <td class="amount positive">+44%</td>
              </tr>
              <tr>
                <td class="indent-1">Protocol Revenue</td>
                <td class="amount">$2,180,000</td>
                <td class="amount">$1,120,000</td>
                <td class="amount positive">+95%</td>
              </tr>
              <tr>
                <td class="indent-1">Platform Revenue</td>
                <td class="amount">$1,800,000</td>
                <td class="amount">$480,000</td>
                <td class="amount positive">+275%</td>
              </tr>
              <tr class="total-row">
                <td><strong>Total Revenue</strong></td>
                <td class="amount"><strong>$12,400,000</strong></td>
                <td class="amount"><strong>$7,440,000</strong></td>
                <td class="amount positive"><strong>+47%</strong></td>
              </tr>

              <tr class="section-header">
                <td colspan="4">Operating Expenses</td>
              </tr>
              <tr>
                <td class="indent-1">Cost of Revenue</td>
                <td class="amount">$4,960,000</td>
                <td class="amount">$3,200,000</td>
                <td class="amount"></td>
              </tr>
              <tr>
                <td class="indent-1">Research & Development</td>
                <td class="amount">$2,480,000</td>
                <td class="amount">$1,600,000</td>
                <td class="amount"></td>
              </tr>
              <tr>
                <td class="indent-1">Sales & Marketing</td>
                <td class="amount">$1,860,000</td>
                <td class="amount">$1,200,000</td>
                <td class="amount"></td>
              </tr>
              <tr>
                <td class="indent-1">General & Administrative</td>
                <td class="amount">$920,000</td>
                <td class="amount">$640,000</td>
                <td class="amount"></td>
              </tr>
              <tr class="total-row">
                <td><strong>Total Operating Expenses</strong></td>
                <td class="amount"><strong>$10,220,000</strong></td>
                <td class="amount"><strong>$6,640,000</strong></td>
                <td class="amount"></td>
              </tr>

              <tr class="total-row highlight">
                <td><strong>Net Income</strong></td>
                <td class="amount"><strong>$2,180,000</strong></td>
                <td class="amount"><strong>$800,000</strong></td>
                <td class="amount positive"><strong>+172%</strong></td>
              </tr>
            </tbody>
          </table>
        </section>

        <section id="balance-sheet">
          <h2>2. Consolidated Balance Sheet</h2>
          <p class="statement-period">As of December 31, 2025</p>

          <table class="financial-table">
            <thead>
              <tr>
                <th>Line Item</th>
                <th class="amount">2025</th>
                <th class="amount">2024</th>
              </tr>
            </thead>
            <tbody>
              <tr class="section-header">
                <td colspan="3">Assets</td>
              </tr>
              <tr>
                <td class="indent-1">Cash and Equivalents</td>
                <td class="amount">$4,200,000</td>
                <td class="amount">$3,360,000</td>
              </tr>
              <tr>
                <td class="indent-1">Digital Assets</td>
                <td class="amount">$8,500,000</td>
                <td class="amount">$5,200,000</td>
              </tr>
              <tr>
                <td class="indent-1">Accounts Receivable</td>
                <td class="amount">$2,800,000</td>
                <td class="amount">$1,840,000</td>
              </tr>
              <tr>
                <td class="indent-1">Intellectual Property</td>
                <td class="amount">$8,200,000</td>
                <td class="amount">$6,400,000</td>
              </tr>
              <tr>
                <td class="indent-1">Other Assets</td>
                <td class="amount">$4,800,000</td>
                <td class="amount">$3,840,000</td>
              </tr>
              <tr class="total-row">
                <td><strong>Total Assets</strong></td>
                <td class="amount"><strong>$28,500,000</strong></td>
                <td class="amount"><strong>$20,640,000</strong></td>
              </tr>

              <tr class="section-header">
                <td colspan="3">Liabilities & Equity</td>
              </tr>
              <tr>
                <td class="indent-1">Accounts Payable</td>
                <td class="amount">$1,420,000</td>
                <td class="amount">$980,000</td>
              </tr>
              <tr>
                <td class="indent-1">Deferred Revenue</td>
                <td class="amount">$2,100,000</td>
                <td class="amount">$1,460,000</td>
              </tr>
              <tr>
                <td class="indent-1">Long-term Debt</td>
                <td class="amount">$4,000,000</td>
                <td class="amount">$4,000,000</td>
              </tr>
              <tr class="total-row">
                <td><strong>Total Liabilities</strong></td>
                <td class="amount"><strong>$7,520,000</strong></td>
                <td class="amount"><strong>$6,440,000</strong></td>
              </tr>
              <tr class="total-row highlight">
                <td><strong>Total Equity</strong></td>
                <td class="amount"><strong>$20,980,000</strong></td>
                <td class="amount"><strong>$14,200,000</strong></td>
              </tr>
            </tbody>
          </table>
        </section>
      `,

      VERSION_HISTORY_ROWS: `
        <tr>
          <td>1.0</td>
          <td>January 9, 2026</td>
          <td>TREASURY-V</td>
          <td>FY2025 Annual Report</td>
          <td>CFO</td>
        </tr>
      `
    }
  },

  // -------------------------------------------------------------------------
  // INVESTOR RELATIONS
  // -------------------------------------------------------------------------
  {
    template: 'investor',
    data: {
      DOCUMENT_TITLE: 'VLTRN Holdings Investment Memorandum',
      DOCUMENT_SUBTITLE: 'Series A Funding Round',
      DOCUMENT_ID: 'VDOC-VLT-IR-2026-0001',
      CLASSIFICATION: 'CONFIDENTIAL',
      VERSION: '1.0',
      ENTITY_NAME: 'VLTRN Holdings, LLC',
      AUTHOR: 'Office of the Chairman',
      PREPARED_BY: 'Investor Relations Team',
      APPROVED_BY: 'Oracle Validator Council',

      // Key metrics for cover
      TOTAL_RAISED: '$4.2M',
      CURRENT_VALUATION: '$28M',
      REVENUE_2025: '$12.4M',
      YOY_GROWTH: '47%',

      MAIN_CONTENT: `
        <section id="opportunity">
          <h2>1. Investment Opportunity</h2>

          <div class="opportunity-grid">
            <div class="opp-card">
              <h4>Multi-Vertical Technology Holding</h4>
              <p>VLTRN operates a diversified portfolio spanning blockchain infrastructure,
              data visualization, creative services, and ticketing platforms.</p>
            </div>
            <div class="opp-card">
              <h4>Proven Revenue Model</h4>
              <p>$12.4M in 2025 revenue with 47% YoY growth across all entities.
              Path to $25M by 2026 with existing pipeline.</p>
            </div>
            <div class="opp-card">
              <h4>Proprietary Technology</h4>
              <p>$8.2M in intellectual property assets including AI agents,
              smart contracts, and automation frameworks.</p>
            </div>
          </div>

          <h3>1.1 Funding Terms</h3>
          <table class="terms-table">
            <tr>
              <td>Round</td>
              <td>Series A</td>
            </tr>
            <tr>
              <td>Target Raise</td>
              <td>$5,000,000</td>
            </tr>
            <tr>
              <td>Pre-Money Valuation</td>
              <td>$28,000,000</td>
            </tr>
            <tr>
              <td>Equity Offered</td>
              <td>15.15%</td>
            </tr>
            <tr>
              <td>Minimum Investment</td>
              <td>$100,000</td>
            </tr>
            <tr>
              <td>Instrument</td>
              <td>SAFE with MFN</td>
            </tr>
          </table>
        </section>

        <section id="portfolio">
          <h2>2. Portfolio Companies</h2>

          <div class="portfolio-grid">
            <div class="portfolio-card">
              <h4>E9th Protocol</h4>
              <p class="category">Blockchain Infrastructure</p>
              <ul>
                <li>ERC-20/ERC-4626 stablecoin system</li>
                <li>$8.2M TVL across 3 chains</li>
                <li>$2.1M protocol revenue</li>
              </ul>
            </div>
            <div class="portfolio-card">
              <h4>DataV Agency</h4>
              <p class="category">Enterprise Analytics</p>
              <ul>
                <li>AI-powered dashboard generation</li>
                <li>28 enterprise clients</li>
                <li>$4.8M service revenue</li>
              </ul>
            </div>
            <div class="portfolio-card">
              <h4>Carbon6 Creative</h4>
              <p class="category">Creator Economy</p>
              <ul>
                <li>156 creator network members</li>
                <li>Tiered revenue sharing model</li>
                <li>$3.2M platform revenue</li>
              </ul>
            </div>
            <div class="portfolio-card">
              <h4>TicketV</h4>
              <p class="category">Event Technology</p>
              <ul>
                <li>Web3-native ticketing platform</li>
                <li>45,000 transactions processed</li>
                <li>$1.8M GMV</li>
              </ul>
            </div>
          </div>
        </section>

        <section id="use-of-funds">
          <h2>3. Use of Funds</h2>

          <table class="use-of-funds-table">
            <thead>
              <tr>
                <th>Category</th>
                <th>Allocation</th>
                <th>Amount</th>
                <th>Purpose</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Technology Development</td>
                <td>40%</td>
                <td>$2,000,000</td>
                <td>Platform expansion, AI capabilities</td>
              </tr>
              <tr>
                <td>Market Expansion</td>
                <td>25%</td>
                <td>$1,250,000</td>
                <td>European & Asian market entry</td>
              </tr>
              <tr>
                <td>Team Growth</td>
                <td>20%</td>
                <td>$1,000,000</td>
                <td>Key hires across entities</td>
              </tr>
              <tr>
                <td>Working Capital</td>
                <td>15%</td>
                <td>$750,000</td>
                <td>Operational reserve</td>
              </tr>
            </tbody>
          </table>
        </section>
      `,

      VERSION_HISTORY_ROWS: `
        <tr>
          <td>1.0</td>
          <td>January 9, 2026</td>
          <td>Investor Relations</td>
          <td>Initial Series A memorandum</td>
          <td>Chairman</td>
        </tr>
      `
    }
  },

  // -------------------------------------------------------------------------
  // GOVERNANCE DOCUMENT
  // -------------------------------------------------------------------------
  {
    template: 'governance',
    data: {
      DOCUMENT_TITLE: 'VLTRN Oracle Council Governance Charter',
      DOCUMENT_SUBTITLE: 'Constitutional Framework for Multi-Signature Governance',
      DOCUMENT_ID: 'VDOC-VLT-GOV-2026-0001',
      CLASSIFICATION: 'ETERNAL',
      VERSION: '1.0',
      ENTITY_NAME: 'VLTRN Holdings, LLC',
      AUTHOR: 'Office of the Chairman',
      PREPARED_BY: 'Governance Committee',
      APPROVED_BY: 'Oracle Validator Council (5/5)',

      MAIN_CONTENT: `
        <section id="purpose">
          <h2>1. Purpose & Authority</h2>

          <p>This Charter establishes the governance framework for the VLTRN Oracle
          Validator Council, the supreme decision-making body for constitutional matters
          within the VLTRN ecosystem.</p>

          <div class="authority-matrix">
            <h3>1.1 Authority Tiers</h3>
            <table class="matrix-table">
              <thead>
                <tr>
                  <th>Tier</th>
                  <th>Role</th>
                  <th>Permissions</th>
                  <th>Consensus</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>CHAIRMAN</td>
                  <td>Supreme Authority</td>
                  <td>governance:*, oracle:override</td>
                  <td>Unilateral</td>
                </tr>
                <tr>
                  <td>ORACLE</td>
                  <td>Consensus Authority</td>
                  <td>governance:validate, oracle:sign</td>
                  <td>4/5 (80%)</td>
                </tr>
                <tr>
                  <td>EXECUTIVE</td>
                  <td>Domain Authority</td>
                  <td>domain:executive</td>
                  <td>N/A</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section id="council">
          <h2>2. Oracle Council Composition</h2>

          <div class="council-grid">
            <div class="oracle-card">
              <h4>Strategic Validator</h4>
              <p>Strategic planning, market positioning, long-term vision</p>
            </div>
            <div class="oracle-card">
              <h4>Financial Validator</h4>
              <p>Financial governance, budget approvals, investment decisions</p>
            </div>
            <div class="oracle-card">
              <h4>Legal Validator</h4>
              <p>Legal compliance, contract validation, regulatory assessment</p>
            </div>
            <div class="oracle-card">
              <h4>Asset/IP Validator</h4>
              <p>Asset protection, IP governance, portfolio decisions</p>
            </div>
            <div class="oracle-card">
              <h4>Technology Validator</h4>
              <p>Technology strategy, architecture decisions, security approvals</p>
            </div>
          </div>
        </section>

        <section id="consensus">
          <h2>3. Consensus Protocol</h2>

          <h3>3.1 Decision Types</h3>
          <table class="decision-table">
            <thead>
              <tr>
                <th>Type</th>
                <th>Threshold</th>
                <th>Timeout</th>
                <th>Examples</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Standard</td>
                <td>4/5 (80%)</td>
                <td>24 hours</td>
                <td>Budget approvals, vendor contracts</td>
              </tr>
              <tr>
                <td>Emergency</td>
                <td>3/5 (60%)</td>
                <td>4 hours</td>
                <td>Security incidents, critical bugs</td>
              </tr>
              <tr>
                <td>Constitutional</td>
                <td>5/5 (100%)</td>
                <td>72 hours + 7-day cooling</td>
                <td>Charter amendments, entity creation</td>
              </tr>
            </tbody>
          </table>

          <h3>3.2 Cryptographic Requirements</h3>
          <ul>
            <li><strong>Algorithm:</strong> Ed25519 (EdDSA) signatures</li>
            <li><strong>Timestamp Tolerance:</strong> 5 minutes</li>
            <li><strong>Nonce:</strong> Unique per signature, no reuse</li>
            <li><strong>Sequence:</strong> Monotonically increasing per validator</li>
          </ul>
        </section>

        <section id="amendments">
          <h2>4. Amendment Process</h2>

          <ol class="amendment-steps">
            <li><strong>Proposal Submission:</strong> Any Oracle may submit amendment proposal</li>
            <li><strong>Discussion Period:</strong> 72-hour deliberation among all Oracles</li>
            <li><strong>Voting:</strong> 5/5 consensus required for approval</li>
            <li><strong>Cooling Period:</strong> 7-day waiting period before implementation</li>
            <li><strong>Execution:</strong> Chairman executes approved amendment</li>
            <li><strong>Documentation:</strong> Audit trail recorded with cryptographic attestation</li>
          </ol>
        </section>
      `,

      VERSION_HISTORY_ROWS: `
        <tr>
          <td>1.0</td>
          <td>January 9, 2026</td>
          <td>Governance Committee</td>
          <td>Initial Charter ratification</td>
          <td>Oracle Council (5/5)</td>
        </tr>
      `
    }
  },

  // -------------------------------------------------------------------------
  // TECHNICAL SPECIFICATION
  // -------------------------------------------------------------------------
  {
    template: 'technical',
    data: {
      DOCUMENT_TITLE: 'E9th Protocol Technical Architecture',
      DOCUMENT_SUBTITLE: 'Smart Contract System Design & Security Framework',
      DOCUMENT_ID: 'VDOC-E9TH-TECH-2026-0001',
      CLASSIFICATION: 'INTERNAL',
      VERSION: '2.0',
      ENTITY_NAME: 'E9th Protocol',
      AUTHOR: 'ARCHITECT-V Technical Lead',
      PREPARED_BY: 'Protocol Engineering Team',
      APPROVED_BY: 'Oracle Technology Validator',

      MAIN_CONTENT: `
        <section id="overview">
          <h2>1. System Overview</h2>

          <p>E9th Protocol is a multi-chain ERC-20/ERC-4626 stablecoin and yield system
          deployed on BSC, Ethereum, and Arbitrum. The protocol enables synthetic dollar
          instruments backed by verified proof-of-reserves.</p>

          <div class="architecture-diagram">
            <pre>
┌─────────────────────────────────────────────────────────────────┐
│                      E9TH PROTOCOL ARCHITECTURE                  │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│   ┌─────────────┐    ┌─────────────┐    ┌─────────────┐        │
│   │   USDTE9    │    │   SE9U      │    │   E9USDT    │        │
│   │   (ERC-20)  │───▶│   (ERC-4626)│───▶│   (Yield)   │        │
│   └─────────────┘    └─────────────┘    └─────────────┘        │
│          │                  │                  │                │
│          ▼                  ▼                  ▼                │
│   ┌─────────────────────────────────────────────────────┐      │
│   │              CHAINLINK PROOF OF RESERVES             │      │
│   └─────────────────────────────────────────────────────┘      │
│                              │                                   │
│          ┌───────────────────┼───────────────────┐              │
│          ▼                   ▼                   ▼              │
│   ┌─────────────┐    ┌─────────────┐    ┌─────────────┐        │
│   │     BSC     │    │  ETHEREUM   │    │  ARBITRUM   │        │
│   └─────────────┘    └─────────────┘    └─────────────┘        │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
            </pre>
          </div>
        </section>

        <section id="contracts">
          <h2>2. Smart Contract Specifications</h2>

          <h3>2.1 Usdte9th.sol (ERC-20)</h3>
          <table class="spec-table">
            <tr>
              <td>Standard</td>
              <td>ERC-20 + ERC-20Permit</td>
            </tr>
            <tr>
              <td>Solidity</td>
              <td>0.8.20</td>
            </tr>
            <tr>
              <td>Max Supply</td>
              <td>1,000,000,000 (1B)</td>
            </tr>
            <tr>
              <td>Decimals</td>
              <td>18</td>
            </tr>
            <tr>
              <td>Access Control</td>
              <td>Role-based (MINTER, PAUSER, ADMIN)</td>
            </tr>
            <tr>
              <td>PoR Integration</td>
              <td>Chainlink Data Feed</td>
            </tr>
          </table>

          <h4>Key Functions</h4>
          <pre class="code-block">
function mint(address to, uint256 amount) external onlyRole(MINTER_ROLE)
function burn(uint256 amount) external
function pause() external onlyRole(PAUSER_ROLE)
function setPoRFeed(address feed) external onlyRole(DEFAULT_ADMIN_ROLE)
function verifyReserves() external view returns (bool, uint256, uint256)
          </pre>

          <h3>2.2 SE9UVault.sol (ERC-4626)</h3>
          <table class="spec-table">
            <tr>
              <td>Standard</td>
              <td>ERC-4626 Tokenized Vault</td>
            </tr>
            <tr>
              <td>Underlying</td>
              <td>USDTE9</td>
            </tr>
            <tr>
              <td>E9U Emission Cap</td>
              <td>10,000,000</td>
            </tr>
            <tr>
              <td>Emission Schedule</td>
              <td>24 months linear</td>
            </tr>
            <tr>
              <td>Epoch Duration</td>
              <td>7 days</td>
            </tr>
          </table>
        </section>

        <section id="security">
          <h2>3. Security Framework</h2>

          <h3>3.1 Access Control Matrix</h3>
          <table class="security-table">
            <thead>
              <tr>
                <th>Role</th>
                <th>Permissions</th>
                <th>Holder</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>DEFAULT_ADMIN</td>
                <td>Role management, upgrades</td>
                <td>Multi-sig (3/5)</td>
              </tr>
              <tr>
                <td>MINTER_ROLE</td>
                <td>Token minting</td>
                <td>Protocol contracts only</td>
              </tr>
              <tr>
                <td>PAUSER_ROLE</td>
                <td>Emergency pause</td>
                <td>Security Council</td>
              </tr>
              <tr>
                <td>VAULT_ADMIN</td>
                <td>Vault parameters</td>
                <td>Multi-sig (3/5)</td>
              </tr>
            </tbody>
          </table>

          <h3>3.2 Audit Status</h3>
          <ul>
            <li><strong>Halborn Security:</strong> Completed December 2025 - 0 Critical, 2 Medium (resolved)</li>
            <li><strong>Internal Review:</strong> Ongoing weekly code review</li>
            <li><strong>Bug Bounty:</strong> Active on Immunefi ($50K max)</li>
          </ul>
        </section>

        <section id="deployment">
          <h2>4. Deployment Addresses</h2>

          <table class="deployment-table">
            <thead>
              <tr>
                <th>Contract</th>
                <th>Chain</th>
                <th>Address</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>USDTE9</td>
                <td>BSC Mainnet</td>
                <td><code>0x1234...5678</code></td>
              </tr>
              <tr>
                <td>SE9UVault</td>
                <td>BSC Mainnet</td>
                <td><code>0xabcd...ef01</code></td>
              </tr>
              <tr>
                <td>E9U Token</td>
                <td>BSC Mainnet</td>
                <td><code>0x9876...5432</code></td>
              </tr>
            </tbody>
          </table>
        </section>
      `,

      VERSION_HISTORY_ROWS: `
        <tr>
          <td>1.0</td>
          <td>October 15, 2025</td>
          <td>Protocol Team</td>
          <td>Initial specification</td>
          <td>CTO</td>
        </tr>
        <tr>
          <td>2.0</td>
          <td>January 9, 2026</td>
          <td>ARCHITECT-V</td>
          <td>Post-audit updates, multi-chain deployment</td>
          <td>Oracle Technology Validator</td>
        </tr>
      `
    }
  },

  // -------------------------------------------------------------------------
  // LEGAL DOCUMENT
  // -------------------------------------------------------------------------
  {
    template: 'legal',
    data: {
      DOCUMENT_TITLE: 'VLTRN Master Services Agreement Template',
      DOCUMENT_SUBTITLE: 'Standard Terms for Professional Services Engagements',
      DOCUMENT_ID: 'VDOC-VLT-LEG-2026-0001',
      CLASSIFICATION: 'INTERNAL',
      VERSION: '1.0',
      ENTITY_NAME: 'VLTRN Holdings, LLC',
      AUTHOR: 'Legal Department',
      PREPARED_BY: 'General Counsel',
      APPROVED_BY: 'Oracle Legal Validator',

      MAIN_CONTENT: `
        <section id="parties">
          <h2>1. Parties</h2>

          <p>This Master Services Agreement ("Agreement") is entered into between:</p>

          <div class="party-block">
            <p><strong>PROVIDER:</strong></p>
            <p>VLTRN Holdings, LLC, a Delaware limited liability company
            ("VLTRN" or "Provider")</p>
          </div>

          <div class="party-block">
            <p><strong>CLIENT:</strong></p>
            <p>[Client Legal Name], a [State] [Entity Type]
            ("Client")</p>
          </div>

          <p>Provider and Client are collectively referred to as the "Parties"
          and individually as a "Party."</p>
        </section>

        <section id="services">
          <h2>2. Services</h2>

          <h3>2.1 Scope of Services</h3>
          <p>Provider agrees to perform the professional services described in
          one or more Statements of Work ("SOW") attached hereto and incorporated
          by reference. Each SOW shall specify:</p>
          <ul>
            <li>Description of deliverables</li>
            <li>Project timeline and milestones</li>
            <li>Fees and payment schedule</li>
            <li>Acceptance criteria</li>
            <li>Project-specific terms</li>
          </ul>

          <h3>2.2 Standard of Performance</h3>
          <p>Provider shall perform all Services in a professional and workmanlike
          manner, consistent with industry standards and the level of care and skill
          ordinarily exercised by other professionals performing similar services.</p>

          <h3>2.3 Change Orders</h3>
          <p>Any changes to the scope of Services must be documented in a written
          Change Order signed by both Parties. Change Orders shall specify any
          adjustments to timeline, fees, or deliverables.</p>
        </section>

        <section id="fees">
          <h2>3. Fees and Payment</h2>

          <h3>3.1 Compensation</h3>
          <p>Client shall pay Provider the fees specified in each SOW. Unless
          otherwise stated, fees are based on:</p>
          <ul>
            <li>Fixed project fees for defined deliverables</li>
            <li>Time and materials at agreed hourly rates</li>
            <li>Retainer arrangements for ongoing services</li>
          </ul>

          <h3>3.2 Payment Terms</h3>
          <p>Payment is due within <strong>thirty (30) days</strong> of invoice date.
          Late payments shall accrue interest at 1.5% per month or the maximum
          rate permitted by law, whichever is less.</p>

          <h3>3.3 Expenses</h3>
          <p>Client shall reimburse Provider for pre-approved expenses incurred
          in connection with the Services, including travel, materials, and
          third-party services.</p>
        </section>

        <section id="ip">
          <h2>4. Intellectual Property</h2>

          <h3>4.1 Work Product</h3>
          <p>Upon full payment, Client shall own all right, title, and interest
          in and to the deliverables specifically created for Client under an SOW
          ("Work Product").</p>

          <h3>4.2 Provider Tools</h3>
          <p>Provider retains all rights in its pre-existing intellectual property,
          methodologies, frameworks, and tools ("Provider Tools"). Client is granted
          a non-exclusive, perpetual license to use any Provider Tools incorporated
          into the Work Product solely in connection with its use of the Work Product.</p>

          <h3>4.3 Feedback</h3>
          <p>Client grants Provider a perpetual, royalty-free license to use any
          feedback, suggestions, or improvements provided by Client for Provider's
          general business purposes.</p>
        </section>

        <section id="confidentiality">
          <h2>5. Confidentiality</h2>

          <h3>5.1 Definition</h3>
          <p>"Confidential Information" means any non-public information disclosed
          by either Party, including but not limited to business plans, technical
          data, customer information, financial information, and trade secrets.</p>

          <h3>5.2 Obligations</h3>
          <p>The receiving Party shall:</p>
          <ul>
            <li>Maintain confidentiality using reasonable care</li>
            <li>Not disclose to third parties without written consent</li>
            <li>Limit access to personnel with need-to-know</li>
            <li>Return or destroy upon request or termination</li>
          </ul>

          <h3>5.3 Exclusions</h3>
          <p>Confidentiality obligations do not apply to information that:</p>
          <ul>
            <li>Was publicly known at time of disclosure</li>
            <li>Was independently developed by the receiving party</li>
            <li>Was rightfully received from a third party</li>
            <li>Is required to be disclosed by law</li>
          </ul>
        </section>

        <section id="term">
          <h2>6. Term and Termination</h2>

          <h3>6.1 Term</h3>
          <p>This Agreement commences on the Effective Date and continues until
          terminated in accordance with this Section 6.</p>

          <h3>6.2 Termination for Convenience</h3>
          <p>Either Party may terminate this Agreement upon <strong>thirty (30) days</strong>
          written notice. Client shall pay for all Services performed through the
          termination date.</p>

          <h3>6.3 Termination for Cause</h3>
          <p>Either Party may terminate immediately if the other Party:</p>
          <ul>
            <li>Materially breaches and fails to cure within 15 days of notice</li>
            <li>Becomes insolvent or files for bankruptcy</li>
            <li>Ceases business operations</li>
          </ul>
        </section>

        <section id="signatures">
          <h2>7. Execution</h2>

          <p>IN WITNESS WHEREOF, the Parties have executed this Agreement as of
          the date last signed below.</p>

          <div class="signature-grid">
            <div class="sig-block">
              <p><strong>PROVIDER: VLTRN Holdings, LLC</strong></p>
              <div class="sig-line">Signature: _______________________</div>
              <div class="sig-line">Name: _______________________</div>
              <div class="sig-line">Title: _______________________</div>
              <div class="sig-line">Date: _______________________</div>
            </div>
            <div class="sig-block">
              <p><strong>CLIENT: [Client Name]</strong></p>
              <div class="sig-line">Signature: _______________________</div>
              <div class="sig-line">Name: _______________________</div>
              <div class="sig-line">Title: _______________________</div>
              <div class="sig-line">Date: _______________________</div>
            </div>
          </div>
        </section>
      `,

      VERSION_HISTORY_ROWS: `
        <tr>
          <td>1.0</td>
          <td>January 9, 2026</td>
          <td>Legal Department</td>
          <td>Standard MSA template</td>
          <td>General Counsel</td>
        </tr>
      `
    }
  }
];

// ============================================================================
// MAIN EXECUTION
// ============================================================================

async function main() {
  console.log(`
╔══════════════════════════════════════════════════════════════════╗
║         VDOC SAMPLE GENERATOR - Institutional PDFs               ║
║                   VLTRN Data Rooms                                ║
╚══════════════════════════════════════════════════════════════════╝
  `);

  const generator = new VDOCGenerator();
  const outputDir = path.join(__dirname, '..', '..', 'sample_documents');

  // Ensure output directory exists
  await fs.ensureDir(outputDir);

  console.log(`Output Directory: ${outputDir}\n`);
  console.log('Generating sample documents...\n');

  const results = [];

  for (const doc of SAMPLE_DOCUMENTS) {
    const title = doc.data.DOCUMENT_TITLE;
    process.stdout.write(`  → ${title.substring(0, 50).padEnd(52)}... `);

    try {
      const result = await generator.generate(doc.template, doc.data, {
        outputDir,
        saveHTML: true
      });
      results.push({ success: true, title, ...result });
      console.log('✓');
    } catch (error) {
      results.push({ success: false, title, error: error.message });
      console.log(`✗ (${error.message})`);
    }
  }

  await generator.close();

  // Summary
  const successful = results.filter(r => r.success).length;
  const failed = results.filter(r => !r.success).length;

  console.log(`
════════════════════════════════════════════════════════════════════
                        GENERATION SUMMARY
════════════════════════════════════════════════════════════════════
  Total:      ${results.length}
  Successful: ${successful}
  Failed:     ${failed}
════════════════════════════════════════════════════════════════════
  `);

  if (successful > 0) {
    console.log('Generated Documents:');
    results.filter(r => r.success).forEach(r => {
      console.log(`  • ${r.documentId}`);
      console.log(`    ${path.basename(r.pdfPath)}`);
    });
  }

  if (failed > 0) {
    console.log('\nFailed Documents:');
    results.filter(r => !r.success).forEach(r => {
      console.log(`  ✗ ${r.title}: ${r.error}`);
    });
    process.exit(1);
  }

  console.log(`\nAll sample documents saved to: ${outputDir}`);
}

main().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
