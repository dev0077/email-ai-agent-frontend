import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  Link,
  Alert,
} from '@mui/material';
import {
  CheckCircle as CheckCircleIcon,
  Settings as SettingsIcon,
  Email as EmailIcon,
  AutoAwesome as AutoAwesomeIcon,
} from '@mui/icons-material';

function GettingStartedGuide({ open, onClose }) {
  const [activeStep, setActiveStep] = useState(0);

  const steps = [
    {
      label: 'Configure Gmail',
      icon: <EmailIcon />,
      content: (
        <Box>
          <Typography variant="body2" paragraph>
            To send email replies, you need to configure your Gmail account:
          </Typography>
          <Typography variant="body2" component="div">
            <strong>Steps:</strong>
            <ol>
              <li>Enable 2-Factor Authentication on your Gmail account</li>
              <li>
                Generate an App Password at{' '}
                <Link 
                  href="https://myaccount.google.com/apppasswords" 
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  myaccount.google.com/apppasswords
                </Link>
              </li>
              <li>Go to Settings and enter your Gmail address and App Password</li>
              <li>Click "Verify Connection" to test</li>
            </ol>
          </Typography>
          <Alert severity="warning" sx={{ mt: 2 }}>
            <strong>Important:</strong> Use the 16-character App Password, not your regular Gmail password!
          </Alert>
        </Box>
      ),
    },
    {
      label: 'Configure AI Agent',
      icon: <SettingsIcon />,
      content: (
        <Box>
          <Typography variant="body2" paragraph>
            Customize how the AI agent behaves:
          </Typography>
          <Typography variant="body2" component="div">
            <strong>Settings you can configure:</strong>
            <ul>
              <li><strong>Enable AI Agent:</strong> Turn on automatic email analysis</li>
              <li><strong>Auto Reply:</strong> Automatically send AI-generated replies</li>
              <li><strong>Reply Tone:</strong> Professional, casual, friendly, or formal</li>
              <li><strong>Reply Delay:</strong> Wait time before sending auto-replies</li>
            </ul>
          </Typography>
          <Alert severity="info" sx={{ mt: 2 }}>
            Start with auto-reply disabled to review AI suggestions before sending
          </Alert>
        </Box>
      ),
    },
    {
      label: 'Try AI Reply Generation',
      icon: <AutoAwesomeIcon />,
      content: (
        <Box>
          <Typography variant="body2" paragraph>
            Test the AI reply generation:
          </Typography>
          <Typography variant="body2" component="div">
            <strong>How to use:</strong>
            <ol>
              <li>Go to the Emails page</li>
              <li>Click "Create Test Email" to add a sample email</li>
              <li>Open the email to view details</li>
              <li>Click "Generate AI Reply" to see AI suggestion</li>
              <li>Review and edit the reply if needed</li>
              <li>Click "Send via Gmail" to send the reply</li>
            </ol>
          </Typography>
          <Alert severity="success" sx={{ mt: 2 }}>
            The AI analyzes the email content and generates contextual replies automatically!
          </Alert>
        </Box>
      ),
    },
    {
      label: 'You\'re All Set!',
      icon: <CheckCircleIcon />,
      content: (
        <Box>
          <Typography variant="body2" paragraph>
            🎉 You're ready to use the Email AI Agent!
          </Typography>
          <Typography variant="body2" component="div">
            <strong>What you can do now:</strong>
            <ul>
              <li>View and manage your emails in the Emails page</li>
              <li>Generate AI-powered replies with one click</li>
              <li>Send replies via Gmail with proper threading</li>
              <li>Enable auto-reply for automatic email responses</li>
              <li>Track email statistics in the Dashboard</li>
            </ul>
          </Typography>
          <Alert severity="info" sx={{ mt: 2 }}>
            <strong>Tip:</strong> Start by creating test emails to familiarize yourself with the AI features
          </Alert>
        </Box>
      ),
    },
  ];

  const handleNext = () => {
    setActiveStep((prevStep) => prevStep + 1);
  };

  const handleBack = () => {
    setActiveStep((prevStep) => prevStep - 1);
  };

  const handleReset = () => {
    setActiveStep(0);
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        <Box display="flex" alignItems="center" gap={1}>
          <AutoAwesomeIcon color="primary" />
          Getting Started with Email AI Agent
        </Box>
      </DialogTitle>
      <DialogContent>
        <Stepper activeStep={activeStep} orientation="vertical">
          {steps.map((step, index) => (
            <Step key={step.label}>
              <StepLabel
                optional={
                  index === steps.length - 1 ? (
                    <Typography variant="caption">Last step</Typography>
                  ) : null
                }
              >
                <Box display="flex" alignItems="center" gap={1}>
                  {step.icon}
                  {step.label}
                </Box>
              </StepLabel>
              <StepContent>
                {step.content}
                <Box sx={{ mt: 2 }}>
                  <Button
                    variant="contained"
                    onClick={handleNext}
                    sx={{ mt: 1, mr: 1 }}
                  >
                    {index === steps.length - 1 ? 'Finish' : 'Continue'}
                  </Button>
                  <Button
                    disabled={index === 0}
                    onClick={handleBack}
                    sx={{ mt: 1, mr: 1 }}
                  >
                    Back
                  </Button>
                </Box>
              </StepContent>
            </Step>
          ))}
        </Stepper>
        {activeStep === steps.length && (
          <Box sx={{ pt: 2 }}>
            <Alert severity="success" icon={<CheckCircleIcon />}>
              All steps completed - you're ready to use Email AI Agent!
            </Alert>
            <Button onClick={handleReset} sx={{ mt: 2 }}>
              Reset Guide
            </Button>
          </Box>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Close</Button>
      </DialogActions>
    </Dialog>
  );
}

export default GettingStartedGuide;

