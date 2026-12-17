const cds =require('@sap/cds');
const bcrypt = require('bcrypt');
const crypto = require('crypto');
const nodemailer = require('nodemailer');

// Configure free SMTP transporter (Example using Gmail App Password)
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.SMTP_USER, // e.g., 'yourapp@gmail.com'
    pass: process.env.SMTP_PASS  // 16-character Google App Password
  }
});

export class CatalogService extends cds.ApplicationService { init() {

  const { Books,Users } = cds.entities('CatalogService')

  this.before (['CREATE', 'UPDATE'], Books, async (req) => {
    console.log('Before CREATE/UPDATE Books', req.data)
  })
  this.after ('READ', Books, async (books, req) => {
    console.log('After READ Books', books)
  })

  this.on('register', async (req) => {
    const { firstName, lastName, email, username, password } = req.data;

    // Check if user or email already exists
    const existing = await SELECT.one.from(Users).where({ username }).or({ email });
    if (existing) return req.error(400, 'Username or Email already exists.');

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Save to DB
    await INSERT.into(Users).entries({
      firstName,
      lastName,
      email,
      username,
      password: hashedPassword
    });

    return 'User registered successfully!';
  });

  this.on('login', async (req) => {
    const { username, password } = req.data;

    // Find user
    const user = await SELECT.one.from(Users).where({ username });
    if (!user) return req.error(401, 'Invalid username or password.');

    // Verify password
    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) return req.error(401, 'Invalid username or password.');

    // Generate JWT Token
    const token = jwt.sign(
      { id: user.ID, username: user.username, roles: ['authenticated-user'] },
      JWT_SECRET,
      { expiresIn: '2h' }
    );

    return {
      token,
      user: { username: user.username, firstName: user.firstName, lastName: user.lastName }
    };
  });

  this.on('forgotPassword', async (req) => {
    const { email } = req.data;
    const user = await SELECT.one.from(Users).where({ email });

    // Security best practice: Don't reveal whether the email exists
    if (!user) {
      return 'If that email is registered, a reset code has been sent.';
    }

    // Generate a secure 6-digit code
    const resetCode = crypto.randomInt(100000, 999999).toString();
    // Set expiration to 15 minutes from now
    const resetCodeExpires = new Date(Date.now() + 15 * 60 * 1000).toISOString();

    await UPDATE(Users).set({ resetCode, resetCodeExpires }).where({ ID: user.ID });

    // Send the email
    await transporter.sendMail({
      from: `"My App Support" <${process.env.SMTP_USER}>`,
      to: email,
      subject: 'Your Password Reset Code',
      text: `Your password reset code is: ${resetCode}. It expires in 15 minutes.`
    });

    return 'If that email is registered, a reset code has been sent.';
  });

  // 4. RESET PASSWORD ACTION
  this.on('resetPassword', async (req) => {
    const { email, code, newPassword } = req.data;
    const user = await SELECT.one.from(Users).where({ email });

    if (!user || user.resetCode !== code) {
      return req.error(400, 'Invalid reset code or email.');
    }

    // Check if the code has expired
    if (new Date(user.resetCodeExpires) < new Date()) {
      return req.error(400, 'Reset code has expired. Please request a new one.');
    }

    // Hash the new password and clear the reset fields
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await UPDATE(Users)
      .set({
        password: hashedPassword,
        resetCode: null,
        resetCodeExpires: null
      })
      .where({ ID: user.ID });

    return 'Password has been reset successfully!';
  });

  return super.init()
}}
