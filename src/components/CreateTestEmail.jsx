import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Box,
  Typography,
  Alert,
  CircularProgress,
} from '@mui/material';
import { Add as AddIcon } from '@mui/icons-material';
import axios from '../config/axios.js';

/**
 * Component to create test emails for demonstration
 */
function CreateTestEmail({ onEmailCreated }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [emailData, setEmailData] = useState({
    from: 'customer@example.com',
    subject: 'Question about your service',
    body: 'Hi,\n\nI have a question about your product pricing and features.\n\nCould you please provide more information?\n\nThank you!',
  });

  const handleOpen = () => {
    setOpen(true);
    setMessage(null);
  };

  const handleClose = () => {
    setOpen(false);
    setMessage(null);
  };

  const handleCreate = async () => {
    try {
      setLoading(true);
      // Since we don't have a direct endpoint to create test emails,
      // we'll use the agent process endpoint which stores emails
      const response = await axios.post('/api/emails', {
        ...emailData,
        to: 'me@example.com', // Add recipient
      });
      
      setMessage({ type: 'success', text: 'Test email created successfully!' });
      setLoading(false);
      
      // Wait a bit to show success message
      setTimeout(() => {
        handleClose();
        if (onEmailCreated) {
          onEmailCreated();
        }
      }, 1500);
    } catch (error) {
      console.error('Error creating test email:', error);
      setMessage({ 
        type: 'error', 
        text: error.response?.data?.message || 'Failed to create test email' 
      });
      setLoading(false);
    }
  };

  const handleChange = (field, value) => {
    setEmailData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <>
      <Button
        variant="outlined"
        startIcon={<AddIcon />}
        onClick={handleOpen}
      >
        Create Test Email
      </Button>

      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle>Create Test Email</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
            Create a test email to try out AI reply generation and Gmail sending.
          </Typography>

          {message && (
            <Alert severity={message.type} sx={{ mb: 2 }}>
              {message.text}
            </Alert>
          )}

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              fullWidth
              label="From"
              value={emailData.from}
              onChange={(e) => handleChange('from', e.target.value)}
              placeholder="sender@example.com"
            />
            <TextField
              fullWidth
              label="Subject"
              value={emailData.subject}
              onChange={(e) => handleChange('subject', e.target.value)}
              placeholder="Email subject"
            />
            <TextField
              fullWidth
              multiline
              rows={6}
              label="Body"
              value={emailData.body}
              onChange={(e) => handleChange('body', e.target.value)}
              placeholder="Email content"
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose} disabled={loading}>
            Cancel
          </Button>
          <Button 
            onClick={handleCreate} 
            variant="contained"
            disabled={loading || !emailData.from || !emailData.subject || !emailData.body}
          >
            {loading ? <CircularProgress size={24} /> : 'Create Email'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

export default CreateTestEmail;

