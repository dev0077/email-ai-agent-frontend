import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Typography,
  Box,
  Switch,
  FormControlLabel,
  TextField,
  Button,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Alert,
  Divider,
  Link,
  CircularProgress,
} from '@mui/material';
import {
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
  Email as EmailIcon,
} from '@mui/icons-material';
import axios from '../config/axios.js';

function Settings() {
  const [settings, setSettings] = useState({
    enabled: false,
    autoReply: false,
    tone: 'professional',
    replyDelay: 5,
  });
  const [gmailConfig, setGmailConfig] = useState({
    email: '',
    appPassword: '',
    configured: false,
  });
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(null);
  const [gmailVerifying, setGmailVerifying] = useState(false);
  const [gmailTesting, setGmailTesting] = useState(false);

  useEffect(() => {
    fetchSettings();
    fetchGmailConfig();
  }, []);

  const fetchSettings = async () => {
    try {
      const response = await axios.get('/api/agent/settings');
      setSettings(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching settings:', error);
      setLoading(false);
    }
  };

  const fetchGmailConfig = async () => {
    try {
      const response = await axios.get('/api/gmail/config');
      if (response.data.configured) {
        setGmailConfig({
          email: response.data.email,
          appPassword: response.data.appPassword,
          configured: true,
        });
      }
    } catch (error) {
      console.error('Error fetching Gmail config:', error);
    }
  };

  const handleSaveSettings = async () => {
    try {
      await axios.put('/api/agent/settings', settings);
      setMessage({ type: 'success', text: 'Settings saved successfully' });
    } catch (error) {
      console.error('Error saving settings:', error);
      setMessage({ type: 'error', text: 'Failed to save settings' });
    }
  };

  const handleSaveGmailConfig = async () => {
    try {
      console.log("🚀 ~ handleSaveGmailConfig ~ gmailConfig:", gmailConfig)
      if (!gmailConfig.email || !gmailConfig.appPassword || gmailConfig.appPassword === 'eywl bchv toga xkpm') {
        setMessage({ type: 'error', text: 'Please enter valid Gmail credentials' });
        return;
      }

      const response = await axios.post('/api/gmail/config', {
        email: gmailConfig.email,
        appPassword: gmailConfig.appPassword,
      });

      setMessage({ type: 'success', text: response.data.message });
      setGmailConfig(prev => ({ ...prev, configured: true }));
      fetchGmailConfig();
    } catch (error) {
      console.error('Error saving Gmail config:', error);
      setMessage({ 
        type: 'error', 
        text: error.response?.data?.message || 'Failed to save Gmail configuration' 
      });
    }
  };

  const handleVerifyGmail = async () => {
    try {
      setGmailVerifying(true);
      const response = await axios.post('/api/gmail/verify');
      setMessage({ 
        type: response.data.success ? 'success' : 'error', 
        text: response.data.message 
      });
      setGmailVerifying(false);
    } catch (error) {
      console.error('Error verifying Gmail:', error);
      setMessage({ type: 'error', text: 'Failed to verify Gmail connection' });
      setGmailVerifying(false);
    }
  };

  const handleTestEmail = async () => {
    try {
      setGmailTesting(true);
      const response = await axios.post('/api/gmail/test');
      setMessage({ 
        type: 'success', 
        text: response.data.message + '. Check your inbox!' 
      });
      setGmailTesting(false);
    } catch (error) {
      console.error('Error sending test email:', error);
      setMessage({ 
        type: 'error', 
        text: error.response?.data?.message || 'Failed to send test email' 
      });
      setGmailTesting(false);
    }
  };

  const handleChange = (field, value) => {
    setSettings((prev) => ({ ...prev, [field]: value }));
  };

  const handleGmailChange = (field, value) => {
    setGmailConfig((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <Container maxWidth="md">
      <Typography variant="h4" gutterBottom>
        Settings
      </Typography>

      {message && (
        <Alert severity={message.type} sx={{ mb: 2 }} onClose={() => setMessage(null)}>
          {message.text}
        </Alert>
      )}

      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          AI Agent Settings
        </Typography>

        <Box sx={{ mb: 3 }}>
          <FormControlLabel
            control={
              <Switch
                checked={settings.enabled}
                onChange={(e) => handleChange('enabled', e.target.checked)}
              />
            }
            label="Enable AI Agent"
          />
          <Typography variant="body2" color="textSecondary">
            Turn on the AI agent to automatically analyze incoming emails
          </Typography>
        </Box>

        <Divider sx={{ my: 2 }} />

        <Box sx={{ mb: 3 }}>
          <FormControlLabel
            control={
              <Switch
                checked={settings.autoReply}
                onChange={(e) => handleChange('autoReply', e.target.checked)}
                disabled={!settings.enabled}
              />
            }
            label="Auto Reply"
          />
          <Typography variant="body2" color="textSecondary">
            Automatically send AI-generated replies
          </Typography>
        </Box>

        <Divider sx={{ my: 2 }} />

        <Box sx={{ mb: 3 }}>
          <FormControl fullWidth>
            <InputLabel>Reply Tone</InputLabel>
            <Select
              value={settings.tone}
              label="Reply Tone"
              onChange={(e) => handleChange('tone', e.target.value)}
              disabled={!settings.enabled}
            >
              <MenuItem value="professional">Professional</MenuItem>
              <MenuItem value="casual">Casual</MenuItem>
              <MenuItem value="friendly">Friendly</MenuItem>
              <MenuItem value="formal">Formal</MenuItem>
            </Select>
          </FormControl>
          <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
            Choose the tone for AI-generated replies
          </Typography>
        </Box>

        <Box sx={{ mb: 3 }}>
          <TextField
            fullWidth
            type="number"
            label="Reply Delay (minutes)"
            value={settings.replyDelay}
            onChange={(e) => handleChange('replyDelay', parseInt(e.target.value))}
            disabled={!settings.enabled || !settings.autoReply}
            inputProps={{ min: 0, max: 60 }}
          />
          <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
            Delay before sending automatic replies
          </Typography>
        </Box>

        <Button variant="contained" onClick={handleSaveSettings} fullWidth>
          Save Settings
        </Button>
      </Paper>

      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>
          <EmailIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
          Gmail Configuration
        </Typography>
        
        <Alert severity="info" sx={{ mb: 2 }}>
          <Typography variant="body2" gutterBottom>
            <strong>Setup Instructions:</strong>
          </Typography>
          <Typography variant="body2" component="div">
            1. Enable 2-Factor Authentication on your Gmail account<br />
            2. Generate an App Password at{' '}
            <Link 
              href="https://myaccount.google.com/apppasswords" 
              target="_blank"
              rel="noopener noreferrer"
            >
              myaccount.google.com/apppasswords
            </Link><br />
            3. Use the 16-character App Password (not your regular password)
          </Typography>
        </Alert>

        {gmailConfig.configured && (
          <Alert 
            severity="success" 
            icon={<CheckCircleIcon />}
            sx={{ mb: 2 }}
          >
            Gmail is configured and ready to use
          </Alert>
        )}

        <Box sx={{ mb: 2 }}>
          <TextField
            fullWidth
            label="Gmail Address"
            value={gmailConfig.email}
            onChange={(e) => handleGmailChange('email', e.target.value)}
            placeholder="your.email@gmail.com"
            sx={{ mb: 2 }}
          />
          
          <TextField
            fullWidth
            label="App Password"
            type="password"
            value={gmailConfig.appPassword}
            onChange={(e) => handleGmailChange('appPassword', e.target.value)}
            placeholder="16-character app password"
            helperText="Use an App Password from Google, not your regular Gmail password"
          />
        </Box>

        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <Button 
            variant="contained" 
            onClick={handleSaveGmailConfig}
          >
            Save Gmail Config
          </Button>
          
          {gmailConfig.configured && (
            <>
              <Button 
                variant="outlined" 
                onClick={handleVerifyGmail}
                disabled={gmailVerifying}
              >
                {gmailVerifying ? <CircularProgress size={24} /> : 'Verify Connection'}
              </Button>
              
              <Button 
                variant="outlined" 
                onClick={handleTestEmail}
                disabled={gmailTesting}
              >
                {gmailTesting ? <CircularProgress size={24} /> : 'Send Test Email'}
              </Button>
            </>
          )}
        </Box>
      </Paper>
    </Container>
  );
}

export default Settings;
