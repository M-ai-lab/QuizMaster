const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const User = require('../models/User');
const auth = require('../middleware/auth');
const admin = require('../config/firebase');
const sendEmail = require('../utils/sendEmail');

const sign = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

const publicUser = (u) => ({
  id: u._id,
  name: u.name,
  email: u.email
});

// REGISTER
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, confirmPassword } = req.body;

    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({
        message: 'Name, email and password are required'
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: 'Password must be at least 6 characters'
      });
    }

    if (confirmPassword !== undefined && password !== confirmPassword) {
      return res.status(400).json({
        message: 'Passwords do not match'
      });
    }

    const exists = await User.findOne({
      email: email.toLowerCase().trim()
    });

    if (exists) {
      return res.status(409).json({
        message: 'An account with this email already exists'
      });
    }

    const hash = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email: email.toLowerCase().trim(),
      password: hash,
      authProvider: 'local'
    });

    res.status(201).json({
      token: sign(user._id),
      user: publicUser(user)
    });

  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: 'Could not create your account. Please try again'
    });
  }
});

// EMAIL AND PASSWORD LOGIN
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({
      email: (email || '').toLowerCase().trim()
    });

    if (
      !user ||
      !user.password ||
      !(await bcrypt.compare(password || '', user.password))
    ) {
      return res.status(401).json({
        message: 'Incorrect email or password'
      });
    }

    res.json({
      token: sign(user._id),
      user: publicUser(user)
    });

  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: 'Could not log you in. Please try again'
    });
  }
});

// GOOGLE LOGIN AND REGISTRATION
router.post('/google', async (req, res) => {
  try {
    const { idToken } = req.body;

    if (!idToken) {
      return res.status(400).json({
        message: 'Google ID token is required'
      });
    }

    const decoded = await admin.verifyIdToken(idToken);

    const email = (decoded.email || '').toLowerCase().trim();

    if (!email || !decoded.email_verified) {
      return res.status(401).json({
        message: 'Verified Google email is required'
      });
    }

    let user = await User.findOne({ email });

    if (user) {
      if (user.googleId && user.googleId !== decoded.uid) {
        return res.status(409).json({
          message: 'This email is already linked to another Google account.'
        });
      }

      user.googleId = decoded.uid;
      await user.save();

    } else {
      user = await User.create({
        name: decoded.name || email.split('@')[0],
        email,
        authProvider: 'google',
        googleId: decoded.uid
      });
    }

    res.json({
      token: sign(user._id),
      user: publicUser(user)
    });

  } catch (err) {
    console.error('Google login error:', err);

    res.status(401).json({
      message: 'Google login failed. Please try again.'
    });
  }
});

// FORGOT PASSWORD
router.post('/forgot-password', async (req, res) => {
  try {
    const email = (req.body.email || '').toLowerCase().trim();

    if (!email) {
      return res.status(400).json({
        message: 'Email is required'
      });
    }

    const message =
      'If an account exists for this email, a password reset link has been sent.';

    const user = await User.findOne({
      email,
      authProvider: 'local',
      password: { $exists: true, $ne: null }
    });

    // Do not reveal whether an email is registered.
    if (!user) {
      return res.json({ message });
    }

    // Generate a secure random token.
    const resetToken = crypto.randomBytes(32).toString('hex');

    // Store only the hashed token in MongoDB.
    const tokenHash = crypto
      .createHash('sha256')
      .update(resetToken)
      .digest('hex');

    user.resetPasswordTokenHash = tokenHash;
    user.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000);

    await user.save();

    const resetLink =
      `${process.env.CLIENT_URL}/reset-password?token=${resetToken}&email=${encodeURIComponent(email)}`;

    const html = `
      <div style="font-family: Arial, sans-serif; padding: 20px;">
        <h2>QuizMaster Password Reset</h2>

        <p>Hello ${user.name},</p>

        <p>We received a request to reset your QuizMaster password.</p>

        <p>Click the button below to create a new password:</p>

        <a href="${resetLink}"
          style="
            display: inline-block;
            background: #16a085;
            color: white;
            padding: 12px 20px;
            text-decoration: none;
            border-radius: 5px;
          ">
          Reset Password
        </a>

        <p>This link expires in 15 minutes.</p>

        <p>If you did not request this, you can ignore this email.</p>

        <p>Regards,<br>QuizMaster Team</p>
      </div>
    `;

    await sendEmail(
      email,
      'QuizMaster - Reset Your Password',
      html
    );

    res.json({ message });

  } catch (err) {
    console.error('Forgot password error:', err);

    res.status(500).json({
      message: 'Unable to send reset email. Please try again later.'
    });
  }
});

// RESET PASSWORD
router.post('/reset-password', async (req, res) => {
  try {
    const { email, token, password, confirmPassword } = req.body;

    if (!email || !token || !password || !confirmPassword) {
      return res.status(400).json({
        message: 'All fields are required'
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: 'Password must be at least 6 characters'
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({
        message: 'Passwords do not match'
      });
    }

    const tokenHash = crypto
      .createHash('sha256')
      .update(token)
      .digest('hex');

    const user = await User.findOne({
      email: email.toLowerCase().trim(),
      authProvider: 'local',
      resetPasswordTokenHash: tokenHash,
      resetPasswordExpires: { $gt: new Date() }
    });

    if (!user) {
      return res.status(400).json({
        message: 'Reset link is invalid or has expired.'
      });
    }

    // Hash and update the new password.
    user.password = await bcrypt.hash(password, 10);

    // Invalidate the reset token after successful use.
    user.resetPasswordTokenHash = undefined;
    user.resetPasswordExpires = undefined;

    await user.save();

    res.json({
      message: 'Password reset successful. You can now log in.'
    });

  } catch (err) {
    console.error('Reset password error:', err);

    res.status(500).json({
      message: 'Unable to reset password. Please try again.'
    });
  }
});

// GET CURRENT USER
router.get('/me', auth, async (req, res) => {
  const user = await User.findById(req.userId);

  if (!user) {
    return res.status(401).json({
      message: 'Account not found'
    });
  }

  res.json({
    user: publicUser(user)
  });
});

module.exports = router;