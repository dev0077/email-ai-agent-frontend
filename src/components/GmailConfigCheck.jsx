import React, { useState, useEffect } from 'react';
import { Alert, Button, Box } from '@mui/material';
import { Settings as SettingsIcon } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import axios from '../config/axios.js';

/**
 * Component to check if Gmail is configured and show a warning if not
 */
function GmailConfigCheck({ showIfConfigured = false }) {
  const [gmailConfigured, setGmailConfigured] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    checkGmailConfig();
  }, []);

  const checkGmailConfig = async () => {
    try {
      const response = await axios.get('/api/gmail/config');
      setGmailConfigured(response.data.configured);
    } catch (error) {
      console.error('Error checking Gmail config:', error);
      setGmailConfigured(false);
    }
  };

  if (gmailConfigured === null) {
    // Still loading
    return null;
  }

  if (gmailConfigured && !showIfConfigured) {
    // Gmail is configured and we don't want to show anything
    return null;
  }

  if (!gmailConfigured) {
    return (
      <Alert 
        severity="warning" 
        sx={{ mb: 2 }}
        action={
          <Button 
            color="inherit" 
            size="small" 
            startIcon={<SettingsIcon />}
            onClick={() => navigate('/settings')}
          >
            Configure
          </Button>
        }
      >
        Gmail is not configured. Please set up your Gmail account in Settings to send replies.
      </Alert>
    );
  }

  if (showIfConfigured) {
    return (
      <Alert severity="success" sx={{ mb: 2 }}>
        ✅ Gmail is configured and ready to send emails
      </Alert>
    );
  }

  return null;
}

export default GmailConfigCheck;

