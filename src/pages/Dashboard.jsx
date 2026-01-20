import React, { useState, useEffect } from 'react';
import {
  Container,
  Grid,
  Paper,
  Typography,
  Box,
  Card,
  CardContent,
  Button,
  CircularProgress,
  Alert,
  Snackbar,
} from '@mui/material';
import {
  Email as EmailIcon,
  CheckCircle as CheckCircleIcon,
  Pending as PendingIcon,
  Error as ErrorIcon,
  HelpOutline as HelpIcon,
  Sync as SyncIcon,
  DeleteSweep as DeleteSweepIcon,
} from '@mui/icons-material';
import axios from '../config/axios.js';
import GmailConfigCheck from '../components/GmailConfigCheck.jsx';
import GettingStartedGuide from '../components/GettingStartedGuide.jsx';

function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showGuide, setShowGuide] = useState(false);
  const [fetchingEmails, setFetchingEmails] = useState(false);
  const [cleaningEmails, setCleaningEmails] = useState(false);
  const [notification, setNotification] = useState({ open: false, message: '', severity: 'info' });

  useEffect(() => {
    // Check authentication
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    console.log('Auth check:', { hasToken: !!token, hasUser: !!userData });
    
    if (!token) {
      console.warn('No authentication token found');
      setNotification({
        open: true,
        message: 'Please login to view dashboard',
        severity: 'warning'
      });
      setLoading(false);
      return;
    }
    
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      console.log('Fetching stats from /api/agent/stats');
      const response = await axios.get('/api/agent/stats');
      console.log('Stats response:', response.data);
      console.log('Status stats:', response.data.statusStats);
      console.log('Category stats:', response.data.categoryStats);
      
      setStats(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching stats:', error);
      console.error('Error status:', error.response?.status);
      console.error('Error details:', error.response?.data);
      
      // Show error notification if stats fetch fails
      if (error.response?.status === 401) {
        setNotification({
          open: true,
          message: 'Authentication failed. Please login again.',
          severity: 'error'
        });
        // Redirect to login after a delay
        setTimeout(() => {
          window.location.href = '/login';
        }, 2000);
      } else {
        setNotification({
          open: true,
          message: error.response?.data?.message || 'Failed to fetch statistics',
          severity: 'error'
        });
      }
      
      setLoading(false);
    }
  };

  const handleFetchEmails = async () => {
    setFetchingEmails(true);
    try {
      const response = await axios.post('/api/gmail/fetch', {
        limit: 20,
        searchCriteria: ['ALL']
      });
      
      const { autoReply, processed, replied } = response.data;
      
      let message = response.data.message;
      if (autoReply && replied > 0) {
        message = `✅ ${message}\n🤖 AI auto-replied to ${replied} email(s)!`;
      }
      
      setNotification({
        open: true,
        message: message,
        severity: 'success'
      });
      
      // Refresh stats after fetching
      fetchStats();
    } catch (error) {
      console.error('Error fetching emails:', error);
      setNotification({
        open: true,
        message: error.response?.data?.message || 'Failed to fetch emails from Gmail',
        severity: 'error'
      });
    } finally {
      setFetchingEmails(false);
    }
  };

  const handleCleanupEmails = async () => {
    setCleaningEmails(true);
    try {
      const response = await axios.delete('/api/gmail/cleanup', {
        data: {
          categories: ['promotional', 'social', 'updates', 'purchases', 'spam', 'trash', 'noreply']
        }
      });
      
      const { totalDeleted, deletedCounts } = response.data;
      
      let message = `🗑️ Cleanup completed!\n`;
      if (deletedCounts.promotional > 0) message += `Promotional: ${deletedCounts.promotional} emails\n`;
      if (deletedCounts.social > 0) message += `Social: ${deletedCounts.social} emails\n`;
      if (deletedCounts.updates > 0) message += `Updates: ${deletedCounts.updates} emails\n`;
      if (deletedCounts.purchases > 0) message += `Purchases: ${deletedCounts.purchases} emails\n`;
      if (deletedCounts.noreply > 0) message += `Noreply: ${deletedCounts.noreply} emails\n`;
      if (deletedCounts.spam > 0) message += `Spam: ${deletedCounts.spam} emails\n`;
      if (deletedCounts.trash > 0) message += `Trash: ${deletedCounts.trash} emails\n`;
      message += `Total deleted: ${totalDeleted} emails`;
      
      setNotification({
        open: true,
        message: message,
        severity: 'success'
      });
      
      // Refresh stats after cleanup
      fetchStats();
    } catch (error) {
      console.error('Error cleaning up emails:', error);
      setNotification({
        open: true,
        message: error.response?.data?.message || 'Failed to cleanup emails',
        severity: 'error'
      });
    } finally {
      setCleaningEmails(false);
    }
  };

  const handleCloseNotification = () => {
    setNotification({ ...notification, open: false });
  };

  const getStatusCount = (status) => {
    if (!stats || !stats.statusStats) return 0;
    const item = stats.statusStats.find((s) => s._id === status);
    return item ? item.count : 0;
  };

  const statCards = [
    {
      title: 'Total Emails',
      value: stats?.statusStats?.reduce((sum, s) => sum + s.count, 0) || 0,
      icon: <EmailIcon fontSize="large" />,
      color: '#1976d2',
    },
    {
      title: 'Pending',
      value: getStatusCount('pending'),
      icon: <PendingIcon fontSize="large" />,
      color: '#ff9800',
    },
    {
      title: 'Replied',
      value: getStatusCount('replied'),
      icon: <CheckCircleIcon fontSize="large" />,
      color: '#4caf50',
    },
    {
      title: 'Failed',
      value: getStatusCount('failed'),
      icon: <ErrorIcon fontSize="large" />,
      color: '#f44336',
    },
  ];

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="lg">
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h4">
          Dashboard
        </Typography>
        <Button
          variant="outlined"
          startIcon={<HelpIcon />}
          onClick={() => setShowGuide(true)}
        >
          Getting Started
        </Button>
      </Box>
      
      <GmailConfigCheck />
      
      {/* Show welcome message if no emails */}
      {stats && stats.statusStats && stats.statusStats.length === 0 && (
        <Alert severity="info" sx={{ mb: 3 }}>
          <Typography variant="body1" gutterBottom>
            <strong>Welcome! 👋</strong>
          </Typography>
          <Typography variant="body2">
            You haven't fetched any emails yet. Click "Fetch Emails from Gmail" below to get started with your AI email agent.
          </Typography>
        </Alert>
      )}
      
      <Grid container spacing={3} sx={{ mb: 3 }}>
        {statCards.map((card, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Box>
                    <Typography color="textSecondary" gutterBottom>
                      {card.title}
                    </Typography>
                    <Typography variant="h4">{card.value}</Typography>
                  </Box>
                  <Box sx={{ color: card.color }}>{card.icon}</Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Email Categories
            </Typography>
            {stats?.categoryStats && stats.categoryStats.length > 0 ? (
              stats.categoryStats.map((cat) => (
                <Box key={cat._id} sx={{ mb: 1 }}>
                  <Typography variant="body2">
                    {cat._id}: {cat.count}
                  </Typography>
                </Box>
              ))
            ) : (
              <Typography variant="body2" color="textSecondary">
                No emails categorized yet. Fetch emails to see statistics.
              </Typography>
            )}
          </Paper>
        </Grid>
        
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Quick Actions
            </Typography>
            <Button
              variant="contained"
              fullWidth
              sx={{ mb: 2 }}
              startIcon={fetchingEmails ? <CircularProgress size={20} color="inherit" /> : <SyncIcon />}
              onClick={handleFetchEmails}
              disabled={fetchingEmails}
            >
              {fetchingEmails ? 'Fetching Emails...' : 'Fetch Emails from Gmail'}
            </Button>
            <Button
              variant="contained"
              color="error"
              fullWidth
              sx={{ mb: 2 }}
              startIcon={cleaningEmails ? <CircularProgress size={20} color="inherit" /> : <DeleteSweepIcon />}
              onClick={handleCleanupEmails}
              disabled={cleaningEmails}
            >
              {cleaningEmails ? 'Cleaning Up...' : 'Cleanup Gmail (Promotions/Social/Updates/Purchases/Noreply/Spam/Trash)'}
            </Button>
            <Button
              variant="contained"
              fullWidth
              sx={{ mb: 2 }}
              onClick={() => window.location.href = '/emails'}
            >
              View All Emails
            </Button>
            <Button
              variant="outlined"
              fullWidth
              onClick={() => window.location.href = '/settings'}
            >
              Agent Settings
            </Button>
          </Paper>
        </Grid>
      </Grid>

      <GettingStartedGuide open={showGuide} onClose={() => setShowGuide(false)} />
      
      <Snackbar
        open={notification.open}
        autoHideDuration={6000}
        onClose={handleCloseNotification}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert onClose={handleCloseNotification} severity={notification.severity} sx={{ width: '100%' }}>
          {notification.message}
        </Alert>
      </Snackbar>
    </Container>
  );
}

export default Dashboard;
