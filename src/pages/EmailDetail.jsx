import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container,
  Paper,
  Typography,
  Box,
  Button,
  TextField,
  Chip,
  Divider,
  CircularProgress,
  Alert,
  Tooltip,
  IconButton,
} from '@mui/material';
import { 
  ArrowBack as ArrowBackIcon, 
  Send as SendIcon,
  AutoAwesome as AutoAwesomeIcon,
  Refresh as RefreshIcon,
  Email as EmailIcon,
} from '@mui/icons-material';
import axios from '../config/axios.js';
import GmailConfigCheck from '../components/GmailConfigCheck.jsx';

function EmailDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [email, setEmail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reply, setReply] = useState('');
  const [sending, setSending] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    fetchEmail();
  }, [id]);

  const fetchEmail = async () => {
    try {
      const response = await axios.get(`/api/emails/${id}`);
      setEmail(response.data);
      if (response.data.aiResponse) {
        setReply(response.data.aiResponse);
      }
      setLoading(false);
    } catch (error) {
      console.error('Error fetching email:', error);
      setLoading(false);
    }
  };

  const handleGenerateReply = async () => {
    try {
      setGenerating(true);
      const response = await axios.post(`/api/agent/generate-reply/${id}`);
      setReply(response.data.reply);
      setGenerating(false);
      setMessage({ type: 'success', text: 'Reply generated successfully' });
    } catch (error) {
      console.error('Error generating reply:', error);
      setGenerating(false);
      setMessage({ type: 'error', text: 'Failed to generate reply' });
    }
  };

  const handleSendReply = async () => {
    try {
      setSending(true);
      const response = await axios.post(`/api/emails/${id}/reply`, { body: reply });
      setMessage({ 
        type: 'success', 
        text: 'Reply sent successfully via Gmail! The email has been delivered.' 
      });
      setSending(false);
      fetchEmail();
    } catch (error) {
      console.error('Error sending reply:', error);
      const errorMessage = error.response?.data?.message || 'Failed to send reply';
      setMessage({ 
        type: 'error', 
        text: errorMessage + '. Please check your Gmail configuration in Settings.' 
      });
      setSending(false);
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  if (!email) {
    return (
      <Container>
        <Alert severity="error">Email not found</Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="md">
      <Box mb={3}>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/emails')}>
          Back to Emails
        </Button>
      </Box>

      <GmailConfigCheck />

      {message && (
        <Alert severity={message.type} sx={{ mb: 2 }} onClose={() => setMessage(null)}>
          {message.text}
        </Alert>
      )}

      <Paper sx={{ p: 3, mb: 3 }}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="h5">{email.subject}</Typography>
          <Box display="flex" gap={1} alignItems="center">
            <Chip 
              label={email.status} 
              color={email.status === 'replied' ? 'success' : 'warning'} 
            />
            {email.repliedAt && (
              <Tooltip title={`Replied on ${new Date(email.repliedAt).toLocaleString()}`}>
                <Chip 
                  icon={<EmailIcon />} 
                  label="Sent" 
                  size="small" 
                  color="success" 
                  variant="outlined"
                />
              </Tooltip>
            )}
          </Box>
        </Box>
        
        <Typography variant="body2" color="textSecondary" gutterBottom>
          From: {email.from}
        </Typography>
        <Typography variant="body2" color="textSecondary" gutterBottom>
          To: {email.to}
        </Typography>
        <Typography variant="body2" color="textSecondary" gutterBottom>
          Date: {new Date(email.createdAt).toLocaleString()}
        </Typography>

        {email.category && (
          <Box mt={2}>
            <Chip label={email.category} size="small" sx={{ mr: 1 }} />
            {email.sentiment && <Chip label={email.sentiment} size="small" />}
          </Box>
        )}

        <Divider sx={{ my: 2 }} />

        <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap' }}>
          {email.body}
        </Typography>
      </Paper>

      <Paper sx={{ p: 3 }}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="h6">
            Reply {email.status === 'replied' && '(Already Sent)'}
          </Typography>
          {email.aiResponse && email.status !== 'replied' && (
            <Tooltip title="Refresh to get new AI suggestion">
              <IconButton onClick={handleGenerateReply} disabled={generating}>
                <RefreshIcon />
              </IconButton>
            </Tooltip>
          )}
        </Box>
        
        {email.status === 'replied' && email.aiResponse && (
          <Alert severity="info" sx={{ mb: 2 }}>
            <Typography variant="body2">
              <strong>Sent Reply:</strong>
            </Typography>
            <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', mt: 1 }}>
              {email.aiResponse}
            </Typography>
          </Alert>
        )}
        
        <TextField
          fullWidth
          multiline
          rows={6}
          value={reply}
          onChange={(e) => setReply(e.target.value)}
          placeholder="Write your reply here or click 'Generate AI Reply'..."
          sx={{ mb: 2 }}
          disabled={email.status === 'replied'}
          helperText={email.status === 'replied' ? 'This email has already been replied to' : 'Reply will be sent via Gmail with proper threading'}
        />

        <Box display="flex" gap={2} flexWrap="wrap">
          <Button
            variant="outlined"
            startIcon={<AutoAwesomeIcon />}
            onClick={handleGenerateReply}
            disabled={generating || email.status === 'replied'}
          >
            {generating ? <CircularProgress size={24} /> : 'Generate AI Reply'}
          </Button>
          <Button
            variant="contained"
            startIcon={<SendIcon />}
            onClick={handleSendReply}
            disabled={sending || !reply || email.status === 'replied'}
          >
            {sending ? <CircularProgress size={24} /> : 'Send via Gmail'}
          </Button>
        </Box>
        
        {email.status !== 'replied' && (
          <Typography variant="caption" color="textSecondary" sx={{ mt: 2, display: 'block' }}>
            💡 Your reply will be sent using Gmail and will appear in the email thread
          </Typography>
        )}
      </Paper>
    </Container>
  );
}

export default EmailDetail;
