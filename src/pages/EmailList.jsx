import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  Chip,
  Button,
  Box,
  CircularProgress,
  Alert,
  Snackbar,
} from '@mui/material';
import { Refresh as RefreshIcon, Sync as SyncIcon, DeleteSweep as DeleteSweepIcon } from '@mui/icons-material';
import axios from '../config/axios.js';
import CreateTestEmail from '../components/CreateTestEmail.jsx';

function EmailList() {
  const [emails, setEmails] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchingEmails, setFetchingEmails] = useState(false);
  const [cleaningEmails, setCleaningEmails] = useState(false);
  const [notification, setNotification] = useState({ open: false, message: '', severity: 'info' });
  const navigate = useNavigate();

  useEffect(() => {
    fetchEmails();
  }, []);

  const fetchEmails = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/emails');
      setEmails(response.data.emails);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching emails:', error);
      setLoading(false);
    }
  };

  const handleFetchFromGmail = async () => {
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
      
      // Refresh email list after fetching
      await fetchEmails();
    } catch (error) {
      console.error('Error fetching emails from Gmail:', error);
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
      
      // Refresh email list after cleanup
      await fetchEmails();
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

  const getStatusColor = (status) => {
    const colors = {
      pending: 'warning',
      processing: 'info',
      replied: 'success',
      failed: 'error',
      ignored: 'default',
    };
    return colors[status] || 'default';
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="lg">
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">Emails</Typography>
        <Box display="flex" gap={2}>
          <CreateTestEmail onEmailCreated={fetchEmails} />
          <Button
            variant="outlined"
            startIcon={fetchingEmails ? <CircularProgress size={20} color="inherit" /> : <SyncIcon />}
            onClick={handleFetchFromGmail}
            disabled={fetchingEmails}
          >
            {fetchingEmails ? 'Fetching...' : 'Fetch from Gmail'}
          </Button>
          <Button
            variant="outlined"
            color="error"
            startIcon={cleaningEmails ? <CircularProgress size={20} color="inherit" /> : <DeleteSweepIcon />}
            onClick={handleCleanupEmails}
            disabled={cleaningEmails}
          >
            {cleaningEmails ? 'Cleaning...' : 'Cleanup Gmail (Promotions/Social/Updates/Purchases/Noreply/Spam/Trash)'}
          </Button>
          <Button
            variant="contained"
            startIcon={<RefreshIcon />}
            onClick={fetchEmails}
          >
            Refresh
          </Button>
        </Box>
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>From</TableCell>
              <TableCell>Subject</TableCell>
              <TableCell>Category</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Date</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {emails.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} align="center">
                  No emails found
                </TableCell>
              </TableRow>
            ) : (
              emails.map((email) => (
                <TableRow
                  key={email._id}
                  hover
                  onClick={() => navigate(`/emails/${email._id}`)}
                  sx={{ cursor: 'pointer' }}
                >
                  <TableCell>{email.from}</TableCell>
                  <TableCell>{email.subject}</TableCell>
                  <TableCell>
                    {email.category && (
                      <Chip label={email.category} size="small" />
                    )}
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={email.status}
                      color={getStatusColor(email.status)}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>{formatDate(email.createdAt)}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
      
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

export default EmailList;
