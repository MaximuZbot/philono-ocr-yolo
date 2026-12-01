import React from 'react';
import { Document, Page, Text, View, StyleSheet, Font } from '@react-pdf/renderer';

// Register fonts if needed, or use standard fonts
Font.register({
  family: 'Inter',
  fonts: [
    { src: 'https://fonts.gstatic.com/s/inter/v12/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuLyfAZ9hiA.woff2', fontWeight: 400 },
    { src: 'https://fonts.gstatic.com/s/inter/v12/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuI6fAZ9hiA.woff2', fontWeight: 600 },
    { src: 'https://fonts.gstatic.com/s/inter/v12/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuGKYAZ9hiA.woff2', fontWeight: 700 },
  ]
});

const styles = StyleSheet.create({
  page: {
    padding: 30,
    fontFamily: 'Inter',
    backgroundColor: '#f8fafc',
    color: '#0f172a',
  },
  section: {
    margin: 10,
    padding: 15,
    backgroundColor: '#ffffff',
    borderRadius: 8,
    border: '1pt solid #e2e8f0',
  },
  title: {
    fontSize: 24,
    fontWeight: 700,
    marginBottom: 10,
    color: '#0f172a',
  },
  subtitle: {
    fontSize: 14,
    fontWeight: 600,
    marginBottom: 5,
    color: '#334155',
  },
  text: {
    fontSize: 10,
    color: '#475569',
    marginBottom: 4,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  col: {
    flex: 1,
  },
  table: {
    display: 'flex',
    width: 'auto',
    borderStyle: 'solid',
    borderWidth: 1,
    borderRightWidth: 0,
    borderBottomWidth: 0,
    borderColor: '#e2e8f0',
  },
  tableRow: {
    margin: 'auto',
    flexDirection: 'row',
  },
  tableColHeader: {
    width: '8.33%',
    borderStyle: 'solid',
    borderWidth: 1,
    borderLeftWidth: 0,
    borderTopWidth: 0,
    borderColor: '#e2e8f0',
    backgroundColor: '#f1f5f9',
  },
  tableCol: {
    width: '8.33%',
    borderStyle: 'solid',
    borderWidth: 1,
    borderLeftWidth: 0,
    borderTopWidth: 0,
    borderColor: '#e2e8f0',
  },
  tableCellHeader: {
    margin: 5,
    fontSize: 8,
    fontWeight: 600,
  },
  tableCell: {
    margin: 5,
    fontSize: 8,
  },
  verdictBox: {
    backgroundColor: '#eff6ff',
    padding: 15,
    borderRadius: 8,
    marginBottom: 15,
    border: '1pt solid #bfdbfe',
  },
  verdictText: {
    fontSize: 12,
    fontWeight: 600,
    color: '#1e40af',
  },
  metricBox: {
    backgroundColor: '#ffffff',
    padding: 10,
    borderRadius: 6,
    border: '1pt solid #e2e8f0',
    flex: 1,
    marginHorizontal: 5,
  },
  metricValue: {
    fontSize: 18,
    fontWeight: 700,
    color: '#0f172a',
  },
  metricLabel: {
    fontSize: 9,
    color: '#64748b',
    textTransform: 'uppercase',
  },
  formulaBox: {
    backgroundColor: '#f8fafc',
    padding: 10,
    borderRadius: 6,
    border: '1pt solid #e2e8f0',
    marginBottom: 15,
  },
  formulaText: {
    fontSize: 10,
    color: '#475569',
    fontFamily: 'Courier',
  }
});

interface PDFReportProps {
  data: any;
  sections: string[];
  formula: string[];
  insights: string;
}

export const PDFReport: React.FC<PDFReportProps> = ({ data, sections, formula, insights }) => {
  const formatNumber = (num: number) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
  };

  const formulaString = formula.join(' ');

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <Text style={styles.title}>Campaign Performance Report</Text>
        
        <View style={styles.verdictBox} wrap={false}>
          <Text style={styles.subtitle}>Campaign Verdict</Text>
          <Text style={styles.verdictText}>
            {data.overallEngagementRate > data.EXPECTED_ER 
              ? "This campaign performed above expectations, driving strong engagement across the board."
              : "This campaign performed below expectations, indicating a need for strategy adjustment."}
          </Text>
        </View>

        <View style={styles.formulaBox} wrap={false}>
          <Text style={styles.subtitle}>Engagement Formula</Text>
          <Text style={styles.formulaText}>Engagement = {formulaString}</Text>
        </View>

        {sections.includes('Overview') && (
          <View style={styles.section} wrap={false}>
            <Text style={styles.subtitle}>Performance Overview</Text>
            <View style={styles.row}>
              <View style={styles.metricBox}>
                <Text style={styles.metricValue}>{formatNumber(data.totalViews)}</Text>
                <Text style={styles.metricLabel}>Total Views</Text>
              </View>
              <View style={styles.metricBox}>
                <Text style={styles.metricValue}>{formatNumber(data.totalEngagement)}</Text>
                <Text style={styles.metricLabel}>Total Engagement</Text>
              </View>
              <View style={styles.metricBox}>
                <Text style={styles.metricValue}>{data.overallEngagementRate.toFixed(2)}%</Text>
                <Text style={styles.metricLabel}>Avg Engagement Rate</Text>
              </View>
              <View style={styles.metricBox}>
                <Text style={styles.metricValue}>{data.medianER.toFixed(2)}%</Text>
                <Text style={styles.metricLabel}>Median ER</Text>
              </View>
            </View>
          </View>
        )}

        <View style={styles.section} wrap={false}>
          <Text style={styles.subtitle}>Benchmarks</Text>
          <View style={styles.row}>
            <View style={styles.metricBox}>
              <Text style={styles.metricLabel}>Top Performer</Text>
              <Text style={styles.metricValue}>{data.creators[0]?.username || 'N/A'}</Text>
            </View>
            <View style={styles.metricBox}>
              <Text style={styles.metricLabel}>Lowest Performer</Text>
              <Text style={styles.metricValue}>{data.creators[data.creators.length - 1]?.username || 'N/A'}</Text>
            </View>
            <View style={styles.metricBox}>
              <Text style={styles.metricLabel}>Metric Clarity</Text>
              <Text style={styles.metricValue}>High</Text>
            </View>
          </View>
        </View>

        {sections.includes('Leaderboard') && (
          <View style={styles.section} wrap={false}>
            <Text style={styles.subtitle}>Creator Leaderboard</Text>
            {data.creators.slice(0, 5).map((c: any, i: number) => (
              <View key={i} style={styles.row}>
                <Text style={styles.text}>{i + 1}. {c.username}</Text>
                <Text style={styles.text}>{formatNumber(c.views)} views | {((c.engagement/c.views)*100).toFixed(2)}% ER</Text>
              </View>
            ))}
          </View>
        )}

        {sections.includes('Insights') && (
          <View style={styles.section} wrap={false}>
            <Text style={styles.subtitle}>AI Strategic Insights</Text>
            <Text style={styles.text}>{insights || "No insights generated yet."}</Text>
          </View>
        )}
      </Page>

      {sections.includes('Table') && (
        <Page size="A4" orientation="landscape" style={styles.page}>
          <Text style={styles.title}>Detailed Post Data</Text>
          <View style={styles.table}>
            <View style={styles.tableRow} fixed>
              <View style={styles.tableColHeader}><Text style={styles.tableCellHeader}>Creator</Text></View>
              <View style={styles.tableColHeader}><Text style={styles.tableCellHeader}>Post ID</Text></View>
              <View style={styles.tableColHeader}><Text style={styles.tableCellHeader}>File Name</Text></View>
              <View style={styles.tableColHeader}><Text style={styles.tableCellHeader}>Views</Text></View>
              <View style={styles.tableColHeader}><Text style={styles.tableCellHeader}>Likes</Text></View>
              <View style={styles.tableColHeader}><Text style={styles.tableCellHeader}>Comments</Text></View>
              <View style={styles.tableColHeader}><Text style={styles.tableCellHeader}>Reposts</Text></View>
              <View style={styles.tableColHeader}><Text style={styles.tableCellHeader}>Shares</Text></View>
              <View style={styles.tableColHeader}><Text style={styles.tableCellHeader}>Saves</Text></View>
              <View style={styles.tableColHeader}><Text style={styles.tableCellHeader}>Total Eng.</Text></View>
              <View style={styles.tableColHeader}><Text style={styles.tableCellHeader}>Eng. %</Text></View>
              <View style={styles.tableColHeader}><Text style={styles.tableCellHeader}>Reach Rank</Text></View>
            </View>
            {data.postStats.map((post: any, i: number) => (
              <View style={styles.tableRow} key={i} wrap={false}>
                <View style={styles.tableCol}><Text style={styles.tableCell}>{post.username}</Text></View>
                <View style={styles.tableCol}><Text style={styles.tableCell}>{post.data?.post_id || '-'}</Text></View>
                <View style={styles.tableCol}><Text style={styles.tableCell}>{post.fileName || '-'}</Text></View>
                <View style={styles.tableCol}><Text style={styles.tableCell}>{formatNumber(post.views)}</Text></View>
                <View style={styles.tableCol}><Text style={styles.tableCell}>{formatNumber(post.likes)}</Text></View>
                <View style={styles.tableCol}><Text style={styles.tableCell}>{formatNumber(post.comments)}</Text></View>
                <View style={styles.tableCol}><Text style={styles.tableCell}>{formatNumber(post.reposts)}</Text></View>
                <View style={styles.tableCol}><Text style={styles.tableCell}>{formatNumber(post.shares)}</Text></View>
                <View style={styles.tableCol}><Text style={styles.tableCell}>{formatNumber(post.saves)}</Text></View>
                <View style={styles.tableCol}><Text style={styles.tableCell}>{formatNumber(post.engagement)}</Text></View>
                <View style={styles.tableCol}><Text style={styles.tableCell}>{post.er.toFixed(2)}%</Text></View>
                <View style={styles.tableCol}><Text style={styles.tableCell}>{post.data?.reach_rank || '-'}</Text></View>
              </View>
            ))}
          </View>
        </Page>
      )}
    </Document>
  );
};
